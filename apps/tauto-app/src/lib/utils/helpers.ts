/**
 * Utility functions
 */

/**
 * Calculate password strength
 */
export function getPasswordStrength(password: string, requirements: Array<{ re: RegExp; label: string }>): number {
  const multiplier = password.length > 5 ? 0 : 1;
  const requirementsMet = requirements.filter((requirement) => requirement.re.test(password)).length;
  return Math.max(100 - (100 / (requirements.length + 1)) * multiplier, (requirementsMet * 100) / requirements.length);
}

/**
 * Read a single search-param value. Next.js hands `searchParams` entries down as
 * `string | string[] | undefined`; this collapses that to one string, falling
 * back to `fallback` when the key is absent.
 */
export function firstParam(
  value: string | string[] | undefined,
  fallback: string,
): string {
  return (Array.isArray(value) ? value[0] : value) ?? fallback;
}

/** Paging, search and sort of a list page, read from its `searchParams`. */
export function listQuery(
  params: Record<string, string | string[] | undefined>,
  defaultSort = 'createdAt',
) {
  return {
    page: parseInt(firstParam(params.page, '1'), 10),
    page_size: parseInt(firstParam(params.page_size, '10'), 10),
    search: firstParam(params.search, ''),
    sort_by: firstParam(params.sort_by, defaultSort),
    order: firstParam(params.order, 'desc') as 'asc' | 'desc',
  };
}

/* ─── UTC date helpers ──────────────────────────────────────────── */

/**
 * Parse a datetime string that may lack timezone info.
 * The API returns bare ISO-8601 strings (e.g. `2026-03-12T09:10:21`) when the
 * DB driver doesn't attach `tzinfo`.  JavaScript's `new Date()` would interpret
 * those as *local* time, causing a ±N-hour offset.  This helper ensures such
 * strings are always parsed as UTC.
 */
export function parseUTCDate(value: string): Date {
  const s = value.trim();
  // A bare date is already UTC, and Safari rejects one with a Z.
  if (/Z$|[+-]\d{2}:\d{2}$|^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(s);
  return new Date(s + 'Z');
}

/**
 * Extract the last ISO-8601 timestamp found in log lines.
 * Used to compute the actual run duration for finished runs.
 */
export function extractLastTimestamp(logs: string): Date | null {
  const isoRe = /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:[.\d]*)?(?:Z|[+-]\d{2}:\d{2}))/g;
  let last: string | null = null;
  let m: RegExpExecArray | null;
  while ((m = isoRe.exec(logs)) !== null) {
    last = m[1] ?? null;
  }
  if (!last) return null;
  const d = new Date(last);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Format an ISO datetime string as a locale-sensitive medium date + time,
 * interpreting bare strings as UTC via `parseUTCDate`.
 */
export function formatDateTimeUTC(value: string): string {
  return parseUTCDate(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });
}

/**
 * Format a millisecond duration as HH:MM:SS.
 */
export function formatElapsed(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((part) => part.toString().padStart(2, '0'))
    .join(':');
}

/**
 * Format a duration in seconds as a compact human-readable string (e.g. "2d 4h", "1h 30m", "45s").
 */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0s";

  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);

  if (d > 0) return h > 0 ? `${d}d ${h}h` : `${d}d`;
  if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`;
  if (m > 0) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  return `${s}s`;
}
