/**
 * Status helpers for the Run detail view.
 */

import { TERMINAL_STATUSES } from '@/config/constants';

/**
 * Detect whether a line looks like a container log (ISO-8601 timestamp at the
 * start, e.g. `2026-03-12T09:10:22.702256654Z …`). Cluster event lines start
 * with a bracketed timestamp instead (`[2026-03-12T09:10:21+00:00]`).
 */
export const CONTAINER_TIMESTAMP_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[.\d]*Z?\s/;
export const RUN_TIMEOUT_MARKER = 'JOB_MAX_EXECUTION_TIME';

export function normalizeStatus(status: string): string {
  if (status === 'success') return 'succeeded';
  if (status === 'stopped') return 'cancelled';
  return status;
}

export function isTerminalStatus(status: string): boolean {
  return TERMINAL_STATUSES.has(normalizeStatus(status));
}
