'use client';

import { useEffect, useState } from 'react';
import { Badge } from '@mantine/core';
import { getRunCostAction } from '@/edition/run';
import { formatElapsed } from '@/lib/utils/helpers';
import type { Run } from '@/types';
import type { RunCost } from '@/edition';
import { LogViewer } from './LogViewer';
import type { useRunLogs } from './useRunLogs';
import { formatDuration } from './runTiming';

type RunLogs = ReturnType<typeof useRunLogs>;

/** The finished run's cost, once billing is on; read again whenever its timing changes. */
export function useRunCost(namespace: string, run: Run, billingEnabled: boolean) {
  const [runCost, setRunCost] = useState<RunCost | null>(null);
  const [runCostLoading, setRunCostLoading] = useState(false);

  useEffect(() => {
    if (!billingEnabled || !run.finished_at) return;
    let cancelled = false;
    setRunCostLoading(true);
    // Only identifiers travel: the server reads this run's timing from the
    // namespace's database, so the card cannot disagree with what is billed.
    getRunCostAction(namespace, run.id)
      .then((result) => {
        if (!cancelled) setRunCost(result);
      })
      .catch(() => {
        if (!cancelled) setRunCost(null);
      })
      .finally(() => {
        if (!cancelled) setRunCostLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [
    billingEnabled,
    namespace,
    run.id,
    run.finished_at,
    run.execution_target,
    run.duration_seconds,
    run.playbook_duration_seconds,
    run.playbook_started,
  ]);
  return { runCost, runCostLoading };
}

/** Live elapsed time while the run goes, then its final duration in the status colour. */
export function LifecycleBadge({ logs, durationSeconds }: { logs: RunLogs; durationSeconds?: number | null }) {
  if (logs.isLive) {
    return (
      <Badge size="sm" variant="light" color="green">
        Live elapsed {formatElapsed(logs.elapsedMs)}
      </Badge>
    );
  }
  const key = logs.statusCssKey;
  return (
    <Badge
      size="sm"
      variant="light"
      style={{
        color: `var(--color-status-${key}-text)`,
        backgroundColor: `var(--color-status-${key}-bg)`,
        borderColor: `var(--color-status-${key}-border)`,
      }}
    >
      Final duration {formatDuration(durationSeconds)}
    </Badge>
  );
}

/** The run's raw logs: container output, cluster events and the sidecar. */
export function RunLogsPanel({
  logs,
  run,
  namespace,
  pollInterval,
}: {
  logs: RunLogs;
  run: Run;
  namespace: string;
  pollInterval: number;
}) {
  return (
    <LogViewer
      activeTab={logs.activeTab}
      onTabChange={logs.setActiveTab}
      logAvailability={{
        container: logs.hasContainerLogs,
        cluster: logs.hasClusterLogs,
        sidecar: logs.hasSidecarLogs,
      }}
      logSource={logs.logSource}
      containerParsedLines={logs.containerParsedLines}
      clusterParsedLines={logs.clusterParsedLines}
      sidecarParsedLines={logs.sidecarParsedLines}
      activeParsedLines={logs.activeParsedLines}
      activeLogs={logs.activeLogs}
      activeIsEmpty={logs.activeIsEmpty}
      matchCount={logs.matchCount}
      totalLineCount={logs.totalLineCount}
      search={logs.search}
      onSearchChange={logs.setSearch}
      autoScroll={logs.autoScroll}
      onAutoScrollToggle={() => logs.setAutoScroll((v) => !v)}
      liveStatus={{
        isLive: logs.isLive,
        isPollingEnabled: logs.isPollingEnabled,
        isRefreshing: logs.isRefreshing,
      }}
      statusLabel={logs.statusLabel}
      statusCssKey={logs.statusCssKey}
      pollInterval={pollInterval}
      runName={run.name}
      namespace={namespace}
      logsTruncated={logs.logsTruncated}
      panelTitle="Execution stacktrace"
      panelDescription="Read the raw container output and cluster events that back the run diagnosis."
      bodyHeight="clamp(240px, 48vh, 560px)"
      containerViewportRef={logs.containerViewportRef}
      clusterViewportRef={logs.clusterViewportRef}
      sidecarViewportRef={logs.sidecarViewportRef}
      onRefresh={logs.fetchLiveState}
    />
  );
}
