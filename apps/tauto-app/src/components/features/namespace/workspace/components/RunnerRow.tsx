import { ActionIcon, Badge, Box, Group, Paper, Switch, Text, Tooltip } from '@mantine/core';
import Link from 'next/link';
import { HiOutlinePencil, HiOutlineStatusOnline, HiOutlineTrash } from 'react-icons/hi';
import type { K8sPendingAction } from '../hooks/useK8sActions';

interface RunnerRowProps {
  name: string;
  host: string;
  enabled: boolean;
  activeRuns: number;
  /** null = unlimited */
  maxConcurrentRuns: number | null;
  verifySsl: boolean;
  hasToken: boolean;
  pending: K8sPendingAction | null;
  canWrite: boolean;
  writeDisabledReason?: string;
  editHref: string;
  onTest: () => void;
  onToggle: () => void;
  onDelete: () => void;
}

const toggleHint = (enabled: boolean) =>
  enabled ? 'Disable — no new runs go here' : 'Enable — new runs can go here';

/** Runs in progress, against the limit when there is one. */
function RunLoadBadge({ activeRuns, maxConcurrentRuns }: { activeRuns: number; maxConcurrentRuns: number | null }) {
  const full = maxConcurrentRuns != null && activeRuns >= maxConcurrentRuns;
  return (
    <Badge size="xs" variant="light" color={full ? 'orange' : activeRuns ? 'blue' : 'gray'}>
      {maxConcurrentRuns != null
        ? `${activeRuns} / ${maxConcurrentRuns} runs${full ? ' · full' : ''}`
        : `${activeRuns} active run${activeRuns === 1 ? '' : 's'}`}
    </Badge>
  );
}

/** An <a> ignores `disabled` (Enter still follows it): read-only users get a real button. */
function EditRunnerButton({ name, href, canWrite, readOnly }: { name: string; href: string; canWrite: boolean; readOnly: string }) {
  return (
    <Tooltip label={canWrite ? 'Edit runner' : readOnly}>
      {canWrite ? (
        <ActionIcon component={Link} href={href} variant="subtle" color="violet" aria-label={`Edit runner ${name}`}>
          <HiOutlinePencil size={16} />
        </ActionIcon>
      ) : (
        <ActionIcon variant="subtle" color="violet" disabled aria-label={`Edit runner ${name}`}>
          <HiOutlinePencil size={16} />
        </ActionIcon>
      )}
    </Tooltip>
  );
}

/** One external runner: identity and on/off on top, state and actions below. */
export function RunnerRow({
  name,
  host,
  enabled,
  activeRuns,
  maxConcurrentRuns,
  verifySsl,
  hasToken,
  pending,
  canWrite,
  writeDisabledReason,
  editHref,
  onTest,
  onToggle,
  onDelete,
}: RunnerRowProps) {
  const busy = (action: K8sPendingAction['action']) =>
    pending?.action === action && pending.runner === name;
  const readOnly = writeDisabledReason ?? 'Read-only';

  return (
    <Paper
      withBorder
      radius="md"
      p="sm"
      className="bg-surface-2"
      style={{ opacity: enabled ? 1 : 0.75, transition: 'opacity 200ms ease' }}
    >
      <Group justify="space-between" align="flex-start" wrap="nowrap" gap="sm">
        <Box style={{ minWidth: 0 }}>
          <Text fw={600} size="sm" truncate title={name}>{name}</Text>
          <Text size="xs" c="dimmed" truncate title={host}>{host || 'No host configured'}</Text>
        </Box>
        <Tooltip label={canWrite ? toggleHint(enabled) : readOnly}>
          <Switch
            size="sm"
            color="violet"
            checked={enabled}
            onChange={onToggle}
            disabled={!canWrite || busy('toggle')}
            aria-label={`${enabled ? 'Disable' : 'Enable'} runner ${name}`}
          />
        </Tooltip>
      </Group>

      <Group justify="space-between" align="center" wrap="wrap" gap={6} mt="sm">
        <Group gap={5}>
          <RunLoadBadge activeRuns={activeRuns} maxConcurrentRuns={maxConcurrentRuns} />
          <Badge size="xs" variant="light" color={verifySsl ? 'teal' : 'orange'}>
            {verifySsl ? 'TLS verified' : 'TLS skip'}
          </Badge>
          {!hasToken && <Badge size="xs" variant="light" color="red">No token</Badge>}
        </Group>
        <Group gap={2} wrap="nowrap">
          <Tooltip label="Test connection">
            <ActionIcon variant="subtle" color="teal" onClick={onTest} loading={busy('test')} aria-label={`Test connection of ${name}`}>
              <HiOutlineStatusOnline size={16} />
            </ActionIcon>
          </Tooltip>
          <EditRunnerButton name={name} href={editHref} canWrite={canWrite} readOnly={readOnly} />
          <Tooltip label={canWrite ? 'Remove runner' : readOnly}>
            <ActionIcon
              variant="subtle"
              color="red"
              onClick={onDelete}
              loading={busy('delete')}
              disabled={!canWrite}
              aria-label={`Remove runner ${name}`}
            >
              <HiOutlineTrash size={16} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>
    </Paper>
  );
}
