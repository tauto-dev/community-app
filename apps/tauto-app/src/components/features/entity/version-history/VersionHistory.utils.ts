import {
  VERSION_ACTION_META,
  VERSION_HISTORY_SKIP_KEYS,
  VERSION_TIMESTAMP_FORMAT,
} from './VersionHistory.constants';

interface DiffRow {
  key: string;
  current: string;
  selected: string;
  changed: boolean;
}

export type { DiffRow };

export function stringifyHistoryValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export function buildFieldRows(current: Record<string, unknown>, selected: Record<string, unknown>): DiffRow[] {
  const keys = new Set([...Object.keys(current || {}), ...Object.keys(selected || {})]);

  return Array.from(keys)
    .flatMap((key) => {
      if (VERSION_HISTORY_SKIP_KEYS.includes(key as typeof VERSION_HISTORY_SKIP_KEYS[number])) return [];
      // FK columns (e.g. inventory_id) are stored in snapshots but omitted from the
      // API response. Skip them to avoid false-positive diffs.
      if (key.endsWith('_id') && !(key in (current || {}))) return [];

      const currentText = stringifyHistoryValue(current?.[key]);
      const selectedText = stringifyHistoryValue(selected?.[key]);

      return [{
        key,
        current: currentText,
        selected: selectedText,
        changed: currentText !== selectedText,
      }];
    })
    .sort((a, b) => a.key.localeCompare(b.key));
}

export function formatVersionDate(iso: string): string {
  return new Date(iso).toLocaleString('en-US', VERSION_TIMESTAMP_FORMAT);
}

export function getVersionActionMeta(action: string) {
  return VERSION_ACTION_META[action as keyof typeof VERSION_ACTION_META] ?? { color: 'gray', label: action };
}
