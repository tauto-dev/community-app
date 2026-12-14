'use client';

import { LocalTime } from '@/components/ui/data-display/LocalTime';
import { Badge, Group, Progress, SimpleGrid, Stack, Text } from '@mantine/core';
import { HiOutlineClock, HiOutlinePlay } from 'react-icons/hi';
import { HiOutlineQueueList, HiOutlineWrenchScrewdriver } from 'react-icons/hi2';

import { RunCostPanel } from '@/edition/run';
import { StatCard } from '@/components/ui/data-display/StatCard';
import type { Run } from '@/types';
import type { RunCost } from '@/edition';
import { RunSection, KeyValueList } from './RunSection';
import { deriveQueueWaitSeconds, deriveRunPhases, formatDuration, type RunPhase } from './runTiming';
import type { useRunLogs } from './useRunLogs';

const BILLED_BADGE: Record<RunPhase['billed'], { label: string; color: string; variant: 'light' | 'outline' }> = {
  yes: { label: 'Billed', color: 'green', variant: 'light' },
  later: { label: 'Metered at finish', color: 'yellow', variant: 'light' },
  no: { label: 'Not billed', color: 'gray', variant: 'outline' },
};

/** Segmented wall-time bar (queue → setup → billable) with a billing-aware legend. */
function PhaseBar({
  phases,
  totalSeconds,
  showBilling,
}: {
  phases: RunPhase[];
  totalSeconds: number;
  showBilling: boolean;
}) {
  if (phases.length === 0 || totalSeconds <= 0) {
    return (
      <Text size="sm" c="dimmed">
        Timing details will appear once the run is scheduled.
      </Text>
    );
  }
  return (
    <div>
      <Progress.Root size={14} radius="xl" aria-label="Run time breakdown by phase">
        {phases.map((phase) => (
          <Progress.Section
            key={phase.key}
            value={(phase.seconds / totalSeconds) * 100}
            color={phase.color}
            striped={phase.live}
            animated={phase.live}
            aria-label={`${phase.label}: ${formatDuration(phase.seconds)}`}
          />
        ))}
      </Progress.Root>
      <Group gap="md" mt="xs" wrap="wrap">
        {phases.map((phase) => {
          const badge = BILLED_BADGE[phase.billed];
          return (
            <Group key={phase.key} gap={6} wrap="nowrap">
              <span
                aria-hidden
                className="inline-block h-2 w-2 flex-shrink-0 rounded-full"
                style={{ backgroundColor: `var(--mantine-color-${phase.color}-6)` }}
              />
              <Text size="xs">
                <Text span fw={600}>{phase.label}</Text>
                <Text span c="dimmed">
                  {' '}· {formatDuration(phase.seconds)} ({Math.round((phase.seconds / totalSeconds) * 100)}%)
                </Text>
              </Text>
              {showBilling && (
                <Badge size="xs" radius="sm" variant={badge.variant} color={badge.color}>
                  {badge.label}
                </Badge>
              )}
            </Group>
          );
        })}
      </Group>
    </div>
  );
}

const TIME_FORMAT = { dateStyle: 'medium', timeStyle: 'medium' } as const;

/** The section's badge: how much of the run is billed. No billing (community, or BILLING_ENABLED off): none. */
function TimingAside({
  billingEnabled,
  isLive,
  timeBilled,
  run,
  totalSeconds,
}: {
  billingEnabled: boolean;
  isLive: boolean;
  timeBilled: boolean;
  run: Run;
  totalSeconds: number;
}) {
  if (!billingEnabled) return null;
  if (isLive) return <Badge size="sm" variant="light" color="yellow">Not billed yet</Badge>;
  if (!timeBilled) return <Badge size="sm" variant="light" color="blue">Flat fee — time not metered</Badge>;
  if (run.playbook_duration_seconds == null) return null;
  return (
    <Badge size="sm" variant="light" color="violet">
      Billed {formatDuration(run.playbook_duration_seconds)} of {formatDuration(totalSeconds)}
    </Badge>
  );
}

function playbookHint(isLive: boolean, billingEnabled: boolean, timeBilled: boolean) {
  if (isLive) return 'Measured when the run finishes';
  if (!billingEnabled) return 'Time spent running the playbook';
  return timeBilled ? 'Billed — the only metered time' : 'Not metered on external runners';
}

/** One card per phase: queue, setup and teardown, playbook, and the total. */
function TimingStats({
  run,
  queueSeconds,
  totalSeconds,
  isLive,
  billingEnabled,
  timeBilled,
}: {
  run: Run;
  queueSeconds: number | null;
  totalSeconds: number;
  isLive: boolean;
  billingEnabled: boolean;
  timeBilled: boolean;
}) {
  const overheadSeconds =
    run.duration_seconds != null && run.playbook_duration_seconds != null
      ? Math.max(0, run.duration_seconds - run.playbook_duration_seconds)
      : null;
  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
      <StatCard
        label="Queue wait"
        value={formatDuration(queueSeconds)}
        icon={<HiOutlineQueueList size={20} />}
        color="orange"
        hint={billingEnabled ? 'Not billed — waiting for a runner' : 'Waiting for a runner'}
        index={0}
      />
      <StatCard
        label="Setup & teardown"
        value={formatDuration(overheadSeconds)}
        icon={<HiOutlineWrenchScrewdriver size={20} />}
        color="gray"
        hint={billingEnabled ? 'Not billed — clone, VPN, pod startup' : 'Clone, VPN, pod startup'}
        index={1}
      />
      <StatCard
        label="Playbook execution"
        value={formatDuration(run.playbook_duration_seconds)}
        icon={<HiOutlinePlay size={20} />}
        color="violet"
        hint={
          isLive
            ? 'Measured when the run finishes'
            : !billingEnabled
              ? 'Time spent running the playbook'
              : timeBilled
                ? 'Billed — the only metered time'
                : 'Not metered on external runners'
        }
        index={2}
      />
      <StatCard
        label="Total wall time"
        value={formatDuration(totalSeconds > 0 ? totalSeconds : null)}
        icon={<HiOutlineClock size={20} />}
        color="indigo"
        hint={isLive ? 'Request → now, still elapsing' : 'Request → finish'}
        index={3}
      />
    </SimpleGrid>
  );
}

/** When the run started and finished, and how long it ran. */
function RunTimes({ run }: { run: Run }) {
  return (
    <KeyValueList
      items={[
        { label: 'Run ID', value: String(run.id) },
        {
          label: 'Started at',
          value: run.started_at ? <LocalTime value={run.started_at} options={TIME_FORMAT} /> : 'Not started yet',
        },
        {
          label: 'Finished at',
          value: run.finished_at ? <LocalTime value={run.finished_at} options={TIME_FORMAT} /> : 'Not finished yet',
        },
        {
          label: 'Execution',
          value: formatDuration(run.duration_seconds),
        },
      ]}
    />
  );
}

interface RunTimingBillingProps {
  run: Run;
  logs: ReturnType<typeof useRunLogs>;
  billingEnabled: boolean;
  runCost: RunCost | null;
  runCostLoading: boolean;
}

/**
 * "Timing & billing" section — one quantitative view of where the run's wall
 * time went (queue → setup → playbook) with explicit billed/not-billed
 * indication per phase. Only playbook pod time is metered (see runTiming.ts).
 */
export function RunTimingBilling({ run, logs, billingEnabled, runCost, runCostLoading }: RunTimingBillingProps) {
  const queueSeconds = deriveQueueWaitSeconds(run, logs.elapsedMs, logs.isLive);
  const timeBilled = run.execution_target !== 'customer';
  const phases = deriveRunPhases(run, queueSeconds, logs.isLive, logs.phaseMs, timeBilled);
  const totalSeconds = phases.reduce((sum, phase) => sum + phase.seconds, 0);


  return (
    <RunSection
      title={billingEnabled ? 'Timing & billing' : 'Timing'}
      description={
        billingEnabled
          ? 'Where the run spent its time and which part of it is billed — only pod playbook execution is metered.'
          : 'Where the run spent its time.'
      }
      icon={<HiOutlineClock size={18} />}
      aside={
        <TimingAside billingEnabled={billingEnabled} isLive={logs.isLive} timeBilled={timeBilled} run={run} totalSeconds={totalSeconds} />
      }
    >
      <Stack gap="lg">
        <PhaseBar phases={phases} totalSeconds={totalSeconds} showBilling={billingEnabled} />

        <TimingStats
          run={run}
          queueSeconds={queueSeconds}
          totalSeconds={totalSeconds}
          isLive={logs.isLive}
          billingEnabled={billingEnabled}
          timeBilled={timeBilled}
        />

        <SimpleGrid cols={{ base: 1, md: billingEnabled ? 2 : 1 }} spacing="lg">
          <RunTimes run={run} />
          {billingEnabled && <RunCostPanel run={run} runCost={runCost} loading={runCostLoading} />}
        </SimpleGrid>
      </Stack>
    </RunSection>
  );
}
