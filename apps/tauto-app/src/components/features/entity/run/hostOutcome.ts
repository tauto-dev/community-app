import type { Run } from '@/types';

export type HostResult = NonNullable<Run['host_results']>[number];

export type Outcome = 'failed' | 'unreachable' | 'changed' | 'ok' | 'skipped';

/** One word for the host; a host where no task ran is skipped, not OK. */
export function hostOutcome(r: HostResult): Outcome {
  if (r.failed > 0) return 'failed';
  if (r.unreachable > 0) return 'unreachable';
  if (r.changed > 0) return 'changed';
  return r.ok > 0 ? 'ok' : 'skipped';
}

/**
 * The hosts to rerun on: failed or unreachable ones. `host` is the inventory
 * alias Ansible reported, which is what `--limit` matches.
 */
export function failedHostsLimit(run: Run): string {
  return (run.host_results ?? [])
    .filter((r) => r.failed > 0 || r.unreachable > 0)
    .map((r) => r.host)
    .join(',');
}
