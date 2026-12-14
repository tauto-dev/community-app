import { useMemo } from 'react';

export type DiffViewMode = 'side-by-side' | 'inline';
export type DiffFilter = 'all' | 'additions' | 'deletions' | 'modified';

export type ChangeKind = 'addition' | 'deletion' | 'modified';
export type FieldStatus = 'unchanged' | ChangeKind;

export interface DiffToken {
  text: string;
  changeId?: string;
  changeKind?: ChangeKind;
  whitespaceHighlightFrom?: number;
  highlightStart?: number;
  highlightEnd?: number;
}

export interface FieldChange {
  id: string;
  kind: ChangeKind;
}

export interface FieldDiff {
  key: string;
  previousText: string;
  currentText: string;
  previousTokens: DiffToken[];
  currentTokens: DiffToken[];
  status: FieldStatus;
  changes: FieldChange[];
}

export interface DiffSummary {
  additions: number;
  deletions: number;
  modified: number;
}

interface UseDiffEngineInput {
  previous: Record<string, unknown>;
  current: Record<string, unknown>;
  skipKeys?: string[];
}

const EMPTY_FIELD_PLACEHOLDER = '—';
const DIFF_MATRIX_COMPLEXITY_LIMIT = 120000;
const SNAPSHOT_FOREIGN_KEY_SUFFIX = '_id';

function stringifyValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function tokenizeDiffUnits(input: string): string[] {
  if (!input) return [];
  return input.match(/[^\n]*\n|[^\n]+/g) ?? [];
}

function normalizeWithoutWhitespace(value: string): string {
  return value.replace(/\s+/g, '');
}

function firstWhitespaceDiffIndex(left: string, right: string): number {
  const max = Math.max(left.length, right.length);
  for (let i = 0; i < max; i += 1) {
    const l = left[i] ?? '';
    const r = right[i] ?? '';
    if (l === r) continue;
    if (/\s/.test(l) || /\s/.test(r)) return i;
  }
  return -1;
}

function computeChangedRange(source: string, other: string): { start: number; end: number } | null {
  if (source === other) return null;

  let start = 0;
  const maxPrefix = Math.min(source.length, other.length);
  while (start < maxPrefix && source[start] === other[start]) {
    start += 1;
  }

  let sourceEnd = source.length;
  let otherEnd = other.length;
  while (sourceEnd > start && otherEnd > start && source[sourceEnd - 1] === other[otherEnd - 1]) {
    sourceEnd -= 1;
    otherEnd -= 1;
  }

  return { start, end: Math.max(start, sourceEnd) };
}

interface RawOp {
  kind: 'equal' | 'add' | 'del';
  text: string;
}

function computeOps(previous: string, current: string): RawOp[] {
  const prevTokens = tokenizeDiffUnits(previous);
  const curTokens = tokenizeDiffUnits(current);

  const n = prevTokens.length;
  const m = curTokens.length;

  if (n === 0 && m === 0) return [];

  const tooLarge = n * m > DIFF_MATRIX_COMPLEXITY_LIMIT;
  if (tooLarge) {
    if (previous === current) return [{ kind: 'equal', text: previous }];
    return [
      ...(previous ? [{ kind: 'del' as const, text: previous }] : []),
      ...(current ? [{ kind: 'add' as const, text: current }] : []),
    ];
  }

  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      const row = dp[i];
      const nextRow = dp[i + 1];
      if (!row || !nextRow) continue;
      if (prevTokens[i] === curTokens[j]) {
        row[j] = (nextRow[j + 1] ?? 0) + 1;
      } else {
        row[j] = Math.max(nextRow[j] ?? 0, row[j + 1] ?? 0);
      }
    }
  }

  let i = 0;
  let j = 0;
  const ops: RawOp[] = [];

  while (i < n && j < m) {
    if (prevTokens[i] === curTokens[j]) {
      ops.push({ kind: 'equal', text: prevTokens[i] ?? '' });
      i += 1;
      j += 1;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      ops.push({ kind: 'del', text: prevTokens[i] ?? '' });
      i += 1;
    } else {
      ops.push({ kind: 'add', text: curTokens[j] ?? '' });
      j += 1;
    }
  }

  while (i < n) {
    ops.push({ kind: 'del', text: prevTokens[i] ?? '' });
    i += 1;
  }

  while (j < m) {
    ops.push({ kind: 'add', text: curTokens[j] ?? '' });
    j += 1;
  }

  return ops;
}

function createModifiedTokenPair(
  previousText: string,
  currentText: string,
  changeId: string,
): { previousToken: DiffToken; currentToken: DiffToken } {
  const whitespaceHighlightFrom = normalizeWithoutWhitespace(previousText) === normalizeWithoutWhitespace(currentText)
    ? firstWhitespaceDiffIndex(previousText, currentText)
    : undefined;

  const previousRange = computeChangedRange(previousText, currentText);
  const currentRange = computeChangedRange(currentText, previousText);

  return {
    previousToken: {
      text: previousText,
      changeId,
      changeKind: 'modified',
      whitespaceHighlightFrom: whitespaceHighlightFrom !== undefined && whitespaceHighlightFrom >= 0 ? whitespaceHighlightFrom : undefined,
      highlightStart: previousRange?.start,
      highlightEnd: previousRange?.end,
    },
    currentToken: {
      text: currentText,
      changeId,
      changeKind: 'modified',
      whitespaceHighlightFrom: whitespaceHighlightFrom !== undefined && whitespaceHighlightFrom >= 0 ? whitespaceHighlightFrom : undefined,
      highlightStart: currentRange?.start,
      highlightEnd: currentRange?.end,
    },
  };
}

function toFieldDiff(fieldKey: string, previousText: string, currentText: string): FieldDiff {
  if (previousText === currentText) {
    const tokens = previousText ? [{ text: previousText }] : [{ text: EMPTY_FIELD_PLACEHOLDER }];
    return {
      key: fieldKey,
      previousText,
      currentText,
      previousTokens: tokens,
      currentTokens: tokens,
      status: 'unchanged',
      changes: [],
    };
  }

  const ops = computeOps(previousText, currentText);
  const previousTokens: DiffToken[] = [];
  const currentTokens: DiffToken[] = [];
  const changes: FieldChange[] = [];

  let pointer = 0;
  let changeIndex = 0;

  while (pointer < ops.length) {
    if (ops[pointer]?.kind === 'equal') {
      const equalChunk: string[] = [];
      while (pointer < ops.length && ops[pointer]?.kind === 'equal') {
        equalChunk.push(ops[pointer]?.text ?? '');
        pointer += 1;
      }
      const text = equalChunk.join('');
      previousTokens.push({ text });
      currentTokens.push({ text });
      continue;
    }

    const run: RawOp[] = [];
    while (pointer < ops.length && ops[pointer]?.kind !== 'equal') {
      const op = ops[pointer];
      if (op) run.push(op);
      pointer += 1;
    }

    const hasAdd = run.some((op) => op.kind === 'add');
    const hasDel = run.some((op) => op.kind === 'del');
    const kind: ChangeKind = hasAdd && hasDel ? 'modified' : hasAdd ? 'addition' : 'deletion';

    if (kind === 'modified') {
      const deletedOps = run.filter((op) => op.kind === 'del');
      const addedOps = run.filter((op) => op.kind === 'add');
      const pairCount = Math.min(deletedOps.length, addedOps.length);

      // Split mixed runs: whitespace-only line edits become '~', true extras stay '+'/'-'.
      for (let idx = 0; idx < pairCount; idx += 1) {
        const prevText = deletedOps[idx]?.text ?? '';
        const curText = addedOps[idx]?.text ?? '';
        const changeId = `${fieldKey}-chg-${changeIndex}`;
        changeIndex += 1;
        changes.push({ id: changeId, kind: 'modified' });

        const pair = createModifiedTokenPair(prevText, curText, changeId);
        previousTokens.push(pair.previousToken);
        currentTokens.push(pair.currentToken);
      }

      for (let idx = pairCount; idx < deletedOps.length; idx += 1) {
        const changeId = `${fieldKey}-chg-${changeIndex}`;
        changeIndex += 1;
        changes.push({ id: changeId, kind: 'deletion' });
        previousTokens.push({ text: deletedOps[idx]?.text ?? '', changeId, changeKind: 'deletion' });
      }

      for (let idx = pairCount; idx < addedOps.length; idx += 1) {
        const changeId = `${fieldKey}-chg-${changeIndex}`;
        changeIndex += 1;
        changes.push({ id: changeId, kind: 'addition' });
        currentTokens.push({ text: addedOps[idx]?.text ?? '', changeId, changeKind: 'addition' });
      }

      continue;
    }

    const changeId = `${fieldKey}-chg-${changeIndex}`;
    changeIndex += 1;
    changes.push({ id: changeId, kind });

    run.forEach((op) => {
      if (op.kind === 'del') {
        previousTokens.push({ text: op.text, changeId, changeKind: 'deletion' });
      }
      if (op.kind === 'add') {
        currentTokens.push({ text: op.text, changeId, changeKind: 'addition' });
      }
    });
  }

  const status: FieldStatus = changes.length === 0
    ? 'unchanged'
    : changes.some((c) => c.kind === 'modified')
      ? 'modified'
      : changes.every((c) => c.kind === 'addition')
        ? 'addition'
        : 'deletion';

  return {
    key: fieldKey,
    previousText,
    currentText,
    previousTokens,
    currentTokens,
    status,
    changes,
  };
}

export function useDiffEngine({ previous, current, skipKeys = [] }: UseDiffEngineInput) {
  return useMemo(() => {
    const excluded = new Set(skipKeys);
    const keys = new Set([...Object.keys(previous || {}), ...Object.keys(current || {})]);

    const fields: FieldDiff[] = Array.from(keys)
      .flatMap((key) => {
        if (excluded.has(key)) return [];
        // Skip raw FK ID columns that only exist in the snapshot (not in the current
        // API response). e.g. `inventory_id` is stored in snapshots but omitted from
        // the serialized resource returned by the API.
        if (key.endsWith(SNAPSHOT_FOREIGN_KEY_SUFFIX) && !(key in (current || {}))) return [];
        return [toFieldDiff(
          key,
          stringifyValue(previous?.[key]),
          stringifyValue(current?.[key]),
        )];
      })
      .sort((a, b) => a.key.localeCompare(b.key));

    const summary: DiffSummary = { additions: 0, deletions: 0, modified: 0 };
    fields.forEach((field) => {
      field.changes.forEach((change) => {
        if (change.kind === 'addition') summary.additions += 1;
        if (change.kind === 'deletion') summary.deletions += 1;
        if (change.kind === 'modified') summary.modified += 1;
      });
    });

    return { fields, summary };
  }, [current, previous, skipKeys]);
}
