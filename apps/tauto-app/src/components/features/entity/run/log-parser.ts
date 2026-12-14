/**
 * Ansible-aware log line classifier and search highlighting.
 */

import type { ParsedLine } from './types';

/* ─── ANSI Stripping ────────────────────────────────────────────── */

const ANSI_PATTERN = /\u001B\[[0-9;]*m/g;

/** Remove ANSI color escape sequences the runner may emit. */
export function stripAnsi(raw: string): string {
  return raw.replace(ANSI_PATTERN, '');
}

/**
 * Kubernetes streams pod logs with `timestamps=true`, so stored lines arrive as
 * `2026-08-01T17:51:29.305142389Z PLAY [test] ***`. Every classifier below
 * anchors on `^`, so the stamp has to come off before matching or nothing but
 * the unanchored recap patterns ever hits.
 *
 * Stripped for *matching only* — the rendered line keeps its timestamp.
 */
const LOG_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z\s+/;

export function stripLogTimestamp(raw: string): string {
  return raw.replace(LOG_TIMESTAMP_PATTERN, '');
}

/* ─── Line Classification ───────────────────────────────────────── */

/**
 * Ordered pattern → kind table. First match wins, so order runs
 * most-specific first — mirrors the previous if/else chain's priority.
 * Adding a color for a new Ansible output pattern is a one-line entry here.
 */
/**
 * Tauto' own termination notices, in the one canonical format the backend
 * emits (`api/tenant/services/run_termination.py`), plus the literals used
 * before that format existed so older runs still stand out.
 *
 * These have to be matched first: a notice must never fall through to the
 * Ansible rules or, worse, to `normal` — which renders it *dimmer* than
 * ordinary output, which is exactly how the reason for a run ending used to
 * be the least visible line in its own log.
 */
export const NOTICE_PATTERN =
  /^\[Tauto · |^\[Stopped by user\]|^\[Run terminated after reaching|^\[Lost connection to Kubernetes cluster\]|^Reconciler: /;

const LINE_RULES: ReadonlyArray<{ test: RegExp; kind: ParsedLine['kind'] }> = [
  { test: NOTICE_PATTERN, kind: 'notice' },
  { test: /^PLAY \[.*\]/, kind: 'play' },
  { test: /^(TASK|RUNNING HANDLER) \[.*\]/, kind: 'task' },
  { test: /^NOTIFIED HANDLER\b/, kind: 'notified' },
  // Debug/register JSON dump opens here — must run before the plain ok:/changed:
  // rows below, so the whole block (header + body, via classifyLines) reads as one color.
  { test: /^(ok|changed):\s\[.*\]\s=>\s*\{\s*$/, kind: 'debug' },
  { test: /^PLAY RECAP/, kind: 'recap' },
  { test: /^ok:\s/, kind: 'ok' },
  { test: /^changed:\s/, kind: 'changed' },
  { test: /^skipping:\s|\.\.\.ignoring$/, kind: 'skipping' },
  { test: /^included:\s/, kind: 'included' },
  { test: /^unreachable:\s|unreachable=([1-9]\d*)/, kind: 'unreachable' },
  { test: /^fatal:\s/, kind: 'fatal' },
  { test: /^failed:\s|failed=([1-9]\d*)|^ERROR!|^NO MORE HOSTS LEFT|^NO HOSTS MATCHED/i, kind: 'failed' },
  { test: /^FAILED - RETRYING:/, kind: 'retrying' },
  { test: /\bDEPRECATION WARNING\b/i, kind: 'deprecation' },
  { test: /\bWARNING\b|\[WARNING\]/i, kind: 'warning' },
  // PLAY RECAP host rows: worst remaining status wins. failed/unreachable matched
  // above; rescued/ignored (a caught-or-shrugged-off failure) is next-worst, so it
  // must run before the two generic ok=/changed= fallbacks below swallow it.
  { test: /\brescued=([1-9]\d*)|\bignored=([1-9]\d*)/, kind: 'warning' },
  { test: /ok=\d+.*changed=([1-9]\d*)/, kind: 'changed' },
  { test: /ok=\d+\s+changed=/, kind: 'ok' },
];

/** Matches Ansible's `(item=...)` loop-iteration suffix. */
const LOOP_ITEM_PATTERN = /\(item=/;

/** Classify a container / Ansible output line by its semantic role. */
export function classifyLine(raw: string, index: number): ParsedLine {
  const line = stripLogTimestamp(raw.trim());
  const kind = LINE_RULES.find((rule) => rule.test.test(line))?.kind ?? 'normal';
  const parsed: ParsedLine = { number: index + 1, raw, kind };
  if (LOOP_ITEM_PATTERN.test(line)) parsed.loopItem = true;
  return parsed;
}

/**
 * Classify a full log blob line by line, carrying block context so that
 * multi-line fatal payloads and `--diff` hunks are colored like Ansible does.
 */
export function classifyLines(raw: string): ParsedLine[] {
  let block: 'fatal' | 'diff' | 'debug' | null = null;
  return raw.split('\n').map((rawLine, index) => {
    const clean = stripAnsi(rawLine);
    const parsed = classifyLine(clean, index);
    // Diff/fatal/debug block detection below anchors too, so it needs the stamp
    // off as well — `parsed.raw` keeps the full line for rendering.
    const trimmed = stripLogTimestamp(clean.trim());

    if (parsed.kind !== 'normal') {
      block =
        parsed.kind === 'fatal' || parsed.kind === 'failed' ? 'fatal' :
        parsed.kind === 'debug' ? 'debug' : null;
      return parsed;
    }
    if (!trimmed) {
      block = null;
      return parsed;
    }

    // Ansible --diff headers: `--- before` (red) / `+++ after` (green) open a hunk.
    if (/^--- /.test(trimmed)) {
      block = 'diff';
      return { ...parsed, kind: 'diff-remove' };
    }
    if (/^\+\+\+ /.test(trimmed)) {
      block = 'diff';
      return { ...parsed, kind: 'diff-add' };
    }
    if (block === 'diff') {
      if (trimmed.startsWith('+')) return { ...parsed, kind: 'diff-add' };
      if (trimmed.startsWith('-')) return { ...parsed, kind: 'diff-remove' };
      if (trimmed.startsWith('@@')) return parsed;
      block = null;
      return parsed;
    }

    // Pretty-printed fatal/debug result dict continues the block while indented / JSON-shaped.
    if ((block === 'fatal' || block === 'debug') && /^[\s{}"\[\]]/.test(clean)) {
      return { ...parsed, kind: block };
    }
    block = null;
    return parsed;
  });
}

/** Classify a Kubernetes cluster event line. */
export function classifyClusterLine(raw: string, index: number): ParsedLine {
  const line = raw.trim();
  if (NOTICE_PATTERN.test(line)) {
    return { number: index + 1, raw, kind: 'notice' };
  }
  if (/^Reason:|^Cluster events:|Container did not start/i.test(line)) {
    return { number: index + 1, raw, kind: 'cluster' };
  }
  if (/Error|Failed|Back-off|OOMKilled|CrashLoop/i.test(line)) {
    return { number: index + 1, raw, kind: 'failed' };
  }
  if (/Warning|Evicted/i.test(line)) {
    return { number: index + 1, raw, kind: 'warning' };
  }
  if (/Pulling|Created|Started|Scheduled|Normal/i.test(line)) {
    return { number: index + 1, raw, kind: 'ok' };
  }
  return { number: index + 1, raw, kind: 'cluster' };
}

/* ─── Line Styling ──────────────────────────────────────────────── */

/** Map a `ParsedLine.kind` to its Tailwind class string. */
export function lineClassName(kind: ParsedLine['kind'], loopItem?: boolean): string {
  const base = lineKindClassName(kind);
  return loopItem ? `${base} opacity-70` : base;
}

function lineKindClassName(kind: ParsedLine['kind']): string {
  switch (kind) {
    case 'play':
      return 'text-brand-300 font-semibold';
    case 'task':
      return 'text-sky-300 font-medium';
    case 'notified':
      return 'text-blue-300';
    case 'recap':
      return 'text-brand-300 font-semibold';
    case 'ok':
      return 'text-emerald-400';
    case 'changed':
      return 'text-amber-300';
    case 'failed':
    case 'fatal':
      return 'text-red-400 bg-red-500/10';
    case 'retrying':
      return 'text-yellow-400 italic';
    case 'unreachable':
      return 'text-rose-400 bg-rose-500/10';
    case 'warning':
      return 'text-fuchsia-400';
    // pink, not purple: `purple` is a banned raw scale, and deprecation still
    // needs to read as a softer sibling of the fuchsia WARNING above it.
    case 'deprecation':
      return 'text-pink-400';
    case 'skipping':
      return 'text-cyan-400 italic';
    case 'included':
      return 'text-cyan-400';
    case 'debug':
      return 'text-teal-300';
    case 'diff-add':
      return 'text-emerald-400';
    case 'diff-remove':
      return 'text-red-400';
    case 'cluster':
      return 'text-orange-300 bg-orange-500/[0.08]';
    // Brand-toned on purpose: a notice is Tauto speaking about the run, not
    // the playbook's own output. The background separates it from the
    // background-less brand PLAY/RECAP headers above.
    case 'notice':
      return 'text-brand-200 bg-brand-500/15 font-semibold';
    default:
      return 'text-content-muted';
  }
}

/* ─── Search Highlighting ───────────────────────────────────────── */

/** Split `raw` into segments matching / not-matching `query` (case-insensitive). */
export function highlightQuery(raw: string, query: string): Array<{ text: string; match: boolean }> {
  if (!query) return [{ text: raw, match: false }];
  const source = raw.toLowerCase();
  const needle = query.toLowerCase();
  const parts: Array<{ text: string; match: boolean }> = [];
  let cursor = 0;
  while (cursor < raw.length) {
    const index = source.indexOf(needle, cursor);
    if (index === -1) {
      parts.push({ text: raw.slice(cursor), match: false });
      break;
    }
    if (index > cursor) {
      parts.push({ text: raw.slice(cursor, index), match: false });
    }
    parts.push({ text: raw.slice(index, index + needle.length), match: true });
    cursor = index + needle.length;
  }
  return parts;
}
