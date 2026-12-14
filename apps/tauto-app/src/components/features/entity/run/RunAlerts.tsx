'use client';

import { Group, Paper, Text, ThemeIcon } from '@mantine/core';
import {
  HiOutlineClock,
  HiOutlineExclamationCircle,
  HiOutlineExclamationTriangle,
  HiOutlineHandRaised,
} from 'react-icons/hi2';

import { terminationCopy, type TerminationTone } from './termination-copy';
import type { TerminationReason } from '@/types/entities';

/** Border/background per tone. A user stop is deliberately not dressed as a failure. */
const TONE_SHELL: Record<TerminationTone, string> = {
  neutral: 'border-brand-400/50 bg-brand-50 dark:bg-brand-900/20',
  warning: 'border-orange-400/50 bg-orange-50 dark:bg-orange-950/20',
  error: 'border-red-400/50 bg-red-50 dark:bg-red-950/20',
};

const TONE_COLOR: Record<TerminationTone, string> = {
  neutral: 'violet',
  warning: 'orange',
  error: 'red',
};

function AlertCard({
  shell,
  color,
  icon,
  title,
  children,
}: {
  shell: string;
  color: string;
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Paper withBorder radius="xl" p="md" className={shell}>
      <Group gap="sm" wrap="nowrap" align="flex-start">
        <ThemeIcon size={38} radius="lg" variant="light" color={color}>
          {icon}
        </ThemeIcon>
        <div>
          <Text fw={700} size="sm">
            {title}
          </Text>
          <Text size="sm" c="dimmed" mt={4}>
            {children}
          </Text>
        </div>
      </Group>
    </Paper>
  );
}

/** Icon per reason — a stop reads as a stop, a timeout as a clock. */
function reasonIcon(reason: TerminationReason) {
  if (reason === 'user_cancelled') return <HiOutlineHandRaised size={20} />;
  if (reason === 'execution_timeout' || reason === 'queue_timeout') {
    return <HiOutlineClock size={20} />;
  }
  return <HiOutlineExclamationTriangle size={20} />;
}

export function RunAlerts({
  showClusterAlert,
  showTimeoutAlert,
  terminationReason,
}: {
  showClusterAlert: boolean;
  /** Pre-`termination_reason` fallback: a run whose log still carries the old notice. */
  showTimeoutAlert: boolean;
  terminationReason?: TerminationReason | null;
}) {
  const copy = terminationCopy(terminationReason);
  // The reason card supersedes the legacy timeout card — never show both.
  const showLegacyTimeout = showTimeoutAlert && !copy;

  if (!showClusterAlert && !showLegacyTimeout && !copy) return null;

  return (
    <>
      {copy && terminationReason && (
        <AlertCard
          shell={TONE_SHELL[copy.tone]}
          color={TONE_COLOR[copy.tone]}
          icon={reasonIcon(terminationReason)}
          title={copy.title}
        >
          {copy.description}
          {copy.nextStep && <> {copy.nextStep}</>}
        </AlertCard>
      )}
      {showClusterAlert && (
        <AlertCard
          shell={TONE_SHELL.warning}
          color={TONE_COLOR.warning}
          icon={<HiOutlineExclamationCircle size={20} />}
          title="Cluster-level issue surfaced first"
        >
          The container did not start cleanly. Inspect the <strong>Cluster Events</strong> tab for
          scheduler, image, or node-related failures before reviewing container output.
        </AlertCard>
      )}
      {showLegacyTimeout && (
        <AlertCard
          shell={TONE_SHELL.warning}
          color={TONE_COLOR.warning}
          icon={<HiOutlineClock size={20} />}
          title="Execution time limit reached"
        >
          Tauto terminated this run after the server-side{' '}
          <strong>JOB_MAX_EXECUTION_TIME</strong> threshold. The timeout notice remains preserved
          inside the logs.
        </AlertCard>
      )}
    </>
  );
}
