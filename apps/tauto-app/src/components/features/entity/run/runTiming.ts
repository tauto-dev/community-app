import { parseUTCDate, formatDuration as formatDurationStrict } from '@/lib/utils/helpers';
import type { Run } from '@/types';

/** Compact duration ("1h 30m") with an em-dash fallback for unknown values. */
export function formatDuration(seconds: number | null | undefined): string {
  return seconds == null ? '—' : formatDurationStrict(seconds);
}

/**
 * Queue wait in seconds — backend value once recorded, otherwise derived from
 * timestamps; while a run is still pending it is the live elapsed time.
 * `elapsedMs` comes from useRunLogs, so this stays hydration-safe (it starts
 * at 0 and only ticks client-side).
 */
export function deriveQueueWaitSeconds(run: Run, elapsedMs: number, isLive: boolean): number | null {
  if (run.queue_duration_seconds != null) return run.queue_duration_seconds;
  if (run.started_at) {
    return (parseUTCDate(run.started_at).getTime() - parseUTCDate(run.runnedAt).getTime()) / 1000;
  }
  return isLive ? elapsedMs / 1000 : null;
}

export interface RunPhase {
  key: 'queue' | 'running' | 'overhead' | 'billable' | 'execution';
  label: string;
  seconds: number;
  color: string;
  /** 'yes' = metered, 'no' = never billed, 'later' = metered once the run finishes. */
  billed: 'yes' | 'no' | 'later';
  /** Still accruing — rendered as an animated striped bar segment. */
  live?: boolean;
}

/**
 * Split a run's wall time (request → finish) into billing-aware phases.
 * Backend semantics (playbook_runner._set_run_completion_metadata):
 * duration_seconds = finished − started (excludes queue);
 * queue_duration_seconds = started − requested;
 * playbook_duration_seconds = pure ansible-playbook pod time — the only part
 * billing meters. External-runner runs bill a flat fee, so no phase is
 * time-metered there (`timeBilled` false).
 */
export function deriveRunPhases(
  run: Run,
  queueSeconds: number | null,
  isLive: boolean,
  phaseMs: number,
  timeBilled: boolean,
): RunPhase[] {
  const phases: RunPhase[] = [];
  const isPendingLive = isLive && !run.started_at;

  if (queueSeconds != null && (queueSeconds > 0 || isPendingLive)) {
    phases.push({
      key: 'queue',
      label: isPendingLive ? 'Pending (queue)' : 'Queue wait',
      seconds: Math.max(0, queueSeconds),
      color: 'orange',
      billed: 'no',
      live: isPendingLive,
    });
  }

  if (isLive) {
    if (run.started_at) {
      phases.push({
        key: 'running',
        label: 'Running',
        seconds: Math.max(0, phaseMs / 1000),
        color: 'violet',
        billed: timeBilled ? 'later' : 'no',
        live: true,
      });
    }
    return phases;
  }

  const execution = run.duration_seconds;
  const billable = run.playbook_duration_seconds;
  if (execution != null && billable != null) {
    phases.push({
      key: 'overhead',
      label: 'Setup & teardown',
      seconds: Math.max(0, execution - billable),
      color: 'gray',
      billed: 'no',
    });
    phases.push({
      key: 'billable',
      label: 'Playbook execution',
      seconds: billable,
      color: 'violet',
      billed: timeBilled ? 'yes' : 'no',
    });
  } else if (execution != null) {
    // Billable split unknown (e.g. the run died before the playbook reported).
    phases.push({ key: 'execution', label: 'Execution', seconds: execution, color: 'gray', billed: 'no' });
  }

  return phases.filter((p) => p.seconds > 0 || p.live);
}
