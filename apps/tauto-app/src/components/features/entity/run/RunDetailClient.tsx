'use client';

import { Alert, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  HiOutlineLightningBolt,
} from 'react-icons/hi';
import { useRouter } from 'next/navigation';

import { ROUTES } from '@/config/constants';
import { rerunRun, stopRun } from '@/server/actions/run.actions';
import { toast } from '@/lib/notifications';
import type { Run } from '@/types';

import { FadeUp } from '@/components/ui/motion';
import { RunHeroHeader } from './RunHeroHeader';
import { ExecutionLifecycleFlow } from './ExecutionLifecycleFlow';
import { useRunLogs } from './useRunLogs';
import { useRunSnapshot } from './useRunSnapshot';
import { isTerminalStatus } from './log-utils';
import RelatedResources from './RelatedResources';
import { RunSection } from './RunSection';
import { RunAlerts } from './RunAlerts';
import { buildRunTimeline } from './buildRunTimeline';
import { RunTimingBilling } from './RunTimingBilling';
import { RunHostResults } from './RunHostResults';
import { RunDriftReport } from './RunDriftReport';
import { LifecycleBadge, RunLogsPanel, useRunCost } from './RunDetailParts';
import { canRerunFailed, runSummaryItems } from './runSummary';

interface Props {
  namespace: string;
  run: Run;
  pollInterval: number;
  billingEnabled?: boolean;
}

export default function RunDetailClient(props: Props) {
  return <RunDetailState key={`${props.namespace}:${props.run.name}`} {...props} />;
}

function RunDetailState({ namespace, run: initialRun, pollInterval, billingEnabled = false }: Props) {
  const router = useRouter();
  const { run, refreshRun } = useRunSnapshot(namespace, initialRun, billingEnabled);
  const { runCost, runCostLoading } = useRunCost(namespace, run, billingEnabled);
  const logs = useRunLogs({ namespace, run, pollInterval, onRunRefresh: refreshRun });
  // Legacy path only: runs that predate `termination_reason` carry their cause
  // as log text. `hasTimeoutNotice` is checked on the full, untruncated log
  // text (see log-window.ts) so a marker outside the bounded tail window
  // still surfaces the banner. Accepts any terminal status — a timed-out run
  // recorded as `cancelled` used to show nothing at all.
  const hasTimeoutFailure =
    !logs.terminationReason
    && isTerminalStatus(logs.currentStatus)
    && logs.hasTimeoutNotice;

  /* ── Actions ── */
  const handleRunAgain = async (limit?: string) => {
    if (!run.play) return;
    logs.setIsMutating(true);
    // Replays this run's own recorded resources rather than the play's current
    // ones, so an inventory edited since does not change what re-running does.
    const result = await rerunRun(run.name, namespace, limit ? { limit } : undefined);
    logs.setIsMutating(false);
    if (!result.success) {
      toast.error({ title: 'Run not started', message: result.error ?? 'Could not start the run. Check that the play and its resources are properly configured.' });
      return;
    }
    const nextRunName = result.data?.run_name;
    toast.success({ title: 'Run started', message: result.message ?? `Started ${run.play}.` });
    router.push(nextRunName ? ROUTES.entityGet(namespace, 'runs', nextRunName) : ROUTES.entityList(namespace, 'runs'));
  };

  const handleStop = async () => {
    modals.openConfirmModal({
      title: 'Stop run',
      centered: true,
      children: <Text size="sm">Stop <strong>{run.name}</strong>? This will cancel the Kubernetes job.</Text>,
      labels: { confirm: 'Stop run', cancel: 'Keep running' },
      confirmProps: { color: 'orange' },
      onConfirm: async () => {
        logs.setIsMutating(true);
        const result = await stopRun(run.name, namespace);
        logs.setIsMutating(false);
        if (!result.success) {
          toast.error({ title: 'Stop failed', message: result.error ?? 'Could not stop the run. It may have already finished.' });
          return;
        }
        logs.setCurrentStatus(logs.normalizeStatus(result.data?.status ?? 'cancelled'));
        logs.setIsPollingEnabled(false);
        toast.success({ title: 'Run stopped', message: result.message ?? 'Run stop requested.' });
        await logs.fetchLiveState();
      },
    });
  };

  const { timelineItems, actualLifecycleIndex } = buildRunTimeline(run, logs, pollInterval);


  const lifecycleSection = (
    <RunSection
      title="Execution lifecycle"
      description="Trace the run from request to completion — each step stamped with its recorded evidence, the current phase highlighted."
      icon={<HiOutlineLightningBolt size={18} />}
      aside={<LifecycleBadge logs={logs} durationSeconds={run.duration_seconds} />}
    >
      <ExecutionLifecycleFlow
        items={timelineItems}
        actualIndex={actualLifecycleIndex}
        isLive={logs.isLive}
      />
    </RunSection>
  );

  const relatedResourcesSection =
    run.related_resources && run.related_resources.length > 0
      ? <RelatedResources namespace={namespace} resources={run.related_resources} />
      : null;

  const showClusterAlert = Boolean(logs.hasClusterLogs && logs.logSource === 'cluster');

  const timelineContent = (
    <Stack gap="lg">
      <RunLogsPanel logs={logs} run={run} namespace={namespace} pollInterval={pollInterval} />
      {logs.pollingError && (
        <Alert color="orange" title="Log refresh failed">
          {logs.pollingError}. Use Refresh logs to retry.
        </Alert>
      )}

      {(showClusterAlert || hasTimeoutFailure || logs.terminationReason) && (
        <Stack gap="md">
          <RunAlerts
            showClusterAlert={showClusterAlert}
            showTimeoutAlert={hasTimeoutFailure}
            terminationReason={logs.terminationReason}
          />
        </Stack>
      )}

      <RunTimingBilling
        run={run}
        logs={logs}
        billingEnabled={billingEnabled}
        runCost={runCost}
        runCostLoading={runCostLoading}
      />

      <RunDriftReport namespace={namespace} run={run} />

      <RunHostResults
        namespace={namespace}
        run={run}
        onRerunFailed={
          // A play that locks `limit` refuses the rerun, so don't offer it.
          canRerunFailed(run, logs) ? (limit) => handleRunAgain(limit) : undefined
        }
      />

      {lifecycleSection}

      {relatedResourcesSection}
    </Stack>
  );

  /* ── Render ── */
  return (
    <Stack gap="lg">
      <RunHeroHeader
        run={run}
        statusColor={logs.statusColor}
        statusLabel={logs.statusLabel}
        statusCssKey={logs.statusCssKey}
        isLive={logs.isLive}
        isMutating={logs.isMutating}
        summaryItems={runSummaryItems(run, logs)}
        onRunAgain={() => handleRunAgain()}
        onStop={handleStop}
      />

      <FadeUp index={1}>
        {timelineContent}
      </FadeUp>
    </Stack>
  );
}
