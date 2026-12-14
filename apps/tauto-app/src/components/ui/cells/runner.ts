import { Badge } from '@mantine/core';

// The two billing classes: the managed cluster is billed per second of playbook
// execution, external runners a flat fee per run. A run on an external runner
// shows that runner's own name instead; the generic label is only a fallback.
export const DISPLAY_LABELS: Record<string, string> = {
  tauto: 'Managed cluster',
  customer: 'External runner',
};

/**
 * What to call the cluster a run executed on: the external runner's name when
 * it has one, else the generic label of its execution target.
 */
export function runnerLabel(executionTarget?: string | null, runnerName?: string | null): string | null {
  if (runnerName) return runnerName;
  if (!executionTarget) return null;
  return DISPLAY_LABELS[executionTarget] ?? executionTarget;
}

/** Badge color by execution target — the billing class, not the runner. */
export function runnerColor(executionTarget?: string | null): string {
  return executionTarget === 'tauto' ? 'violet' : executionTarget === 'customer' ? 'blue' : 'gray';
}
