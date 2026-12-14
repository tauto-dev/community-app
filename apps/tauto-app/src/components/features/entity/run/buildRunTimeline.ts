import { formatDateTimeUTC } from '@/lib/utils/helpers';
import type { Run } from '@/types';
import type { useRunLogs } from './useRunLogs';
import { deriveQueueWaitSeconds, formatDuration } from './runTiming';

export function buildRunTimeline(run: Run, logs: ReturnType<typeof useRunLogs>, pollInterval: number) {
  // Queue wait live, from timestamps already on hand, instead of waiting for
  // the backend's post-completion queue_duration_seconds — otherwise a
  // pending/running run shows "unavailable" for its entire life.
  const queueWaitSeconds = deriveQueueWaitSeconds(run, logs.elapsedMs, logs.isLive);

  const timelineItems = [
    {
      key: 'requested',
      color: 'blue',
      label: 'Requested',
      timestamp: formatDateTimeUTC(run.runnedAt),
      body: `Triggered by ${run.runnedBy}.`,
      stateLabel: 'Recorded',
    },
    {
      key: 'scheduled',
      color: 'yellow',
      label: 'Scheduled',
      timestamp: queueWaitSeconds != null ? `Waited ${formatDuration(queueWaitSeconds)}` : 'Queue wait unavailable',
      body: run.started_at
        ? `Queue cleared before execution started at ${formatDateTimeUTC(run.started_at)}.`
        : `Still pending — ${formatDuration(queueWaitSeconds)} and counting.`,
      stateLabel: run.started_at ? 'Queued' : 'Pending',
    },
    {
      key: 'started',
      color: 'violet',
      label: 'Started',
      timestamp: run.started_at ? formatDateTimeUTC(run.started_at) : 'Not started yet',
      body: logs.isLive
        ? `Execution is active and the stacktrace refreshes every ${pollInterval / 1000}s.`
        : `Execution closed with status ${logs.statusLabel.toLowerCase()}.`,
      stateLabel: logs.isLive ? 'Live' : 'Closed',
    },
    {
      key: 'finished',
      color: logs.statusColor,
      label: 'Finished',
      timestamp: run.finished_at ? formatDateTimeUTC(run.finished_at) : 'Not finished yet',
      body: run.finished_at
        ? `Execution took ${formatDuration(run.duration_seconds)} — ${formatDuration(run.playbook_duration_seconds)} of that was billable playbook time.`
        : 'Completion details will appear here when the run terminates.',
      stateLabel: run.finished_at ? logs.statusLabel : 'Pending',
    },
  ];

  const actualLifecycleIndex = run.finished_at ? 3 : run.started_at ? 2 : 1;

  return { timelineItems, actualLifecycleIndex };
}
