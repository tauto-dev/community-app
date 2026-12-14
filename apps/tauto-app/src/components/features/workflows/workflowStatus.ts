import { statusBadgeStyle } from '@/config/constants';
import { parseUTCDate } from '@/lib/utils/helpers';
import type { WorkflowNodeRun, WorkflowRun } from '@/types';

/** A workflow or node status as one of the run status colours (STATUS_CSS_KEY). */
const AS_RUN_STATUS: Record<string, string> = {
  pending: 'pending',
  launching: 'running',
  deferred: 'pending',
  running: 'running',
  awaiting_approval: 'pending',
  succeeded: 'succeeded',
  approved: 'succeeded',
  failed: 'failed',
  denied: 'failed',
  timed_out: 'timeout',
  skipped: 'cancelled',
  cancelled: 'cancelled',
};

export const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  launching: 'Starting',
  deferred: 'Waiting to start',
  running: 'Running',
  awaiting_approval: 'Waiting for approval',
  succeeded: 'Succeeded',
  approved: 'Approved',
  failed: 'Failed',
  denied: 'Denied',
  timed_out: 'Timed out',
  skipped: 'Skipped',
  cancelled: 'Cancelled',
};

export const workflowStatusStyle = (status: string) =>
  statusBadgeStyle(AS_RUN_STATUS[status] ?? 'unknown');

export const isActiveWorkflow = (status: string) =>
  status === 'running' || status === 'awaiting_approval';

/** Seconds from *from* to *to* (or now); null without a start. */
export const secondsBetween = (from?: string | null, to?: string | null): number | null =>
  from ? Math.max(0, ((to ? parseUTCDate(to) : new Date()).getTime() - parseUTCDate(from).getTime()) / 1000) : null;

export const fullTime = (iso?: string | null) => (iso ? parseUTCDate(iso).toLocaleString() : '');

/**
 * Steps in the order they were triggered: those that started by start time,
 * then the rest by where the links put them (a step after its sources), then
 * as saved.
 */
export function inRunOrder(run: WorkflowRun): WorkflowNodeRun[] {
  const keys = ((run.graph?.nodes ?? []) as { key: string }[]).map((n) => n.key);
  const edges = (run.graph?.edges ?? []) as { source: string; target: string }[];
  // Depth: the longest chain of links leading to a step (the graph has no loops).
  const depth = new Map<string, number>();
  const depthOf = (key: string, seen = new Set<string>()): number => {
    if (depth.has(key)) return depth.get(key)!;
    if (seen.has(key)) return 0;
    seen.add(key);
    const d = Math.max(-1, ...edges.filter((e) => e.target === key).map((e) => depthOf(e.source, seen))) + 1;
    depth.set(key, d);
    return d;
  };
  const at = (n: WorkflowNodeRun) =>
    n.started_at && n.status !== 'skipped' ? parseUTCDate(n.started_at).getTime() : Number.MAX_SAFE_INTEGER;
  return [...(run.nodes ?? [])].sort(
    (a, b) =>
      at(a) - at(b) ||
      depthOf(a.node_key) - depthOf(b.node_key) ||
      keys.indexOf(a.node_key) - keys.indexOf(b.node_key)
  );
}

/** How many steps ran to an end, and how many a failure or denial skipped (the API counts both as done). */
export function stepCounts(run: WorkflowRun): { done: number; skipped: number; total: number } {
  const skipped = (run.nodes ?? []).filter((n) => n.status === 'skipped').length;
  return { done: Math.max((run.steps_done ?? 0) - skipped, 0), skipped, total: run.steps_total ?? 0 };
}

/** A step that never ran (not yet, or skipped): drawn hollow rather than in a status colour. */
export const neverRan = (status: string) => status === 'pending' || status === 'skipped';
