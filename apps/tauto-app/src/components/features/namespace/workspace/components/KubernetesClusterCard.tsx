import { ActionIcon, Badge, Box, Button, Group, Paper, SimpleGrid, Stack, Text, ThemeIcon, Tooltip } from '@mantine/core';
import Link from 'next/link';
import { HiOutlineCloud, HiOutlinePlus, HiOutlineStatusOnline } from 'react-icons/hi';
import { CardInfoNotice } from './CardInfoNotice';
import { RunnerRow } from './RunnerRow';
import { SetupGuideButton } from '@/components/ui/setup-guide';
import { ROUTES } from '@/config/constants';
import type { RunnersList } from '@/types';
import type { useK8sActions } from '../hooks/useK8sActions';

const Strong = ({ children }: { children: React.ReactNode }) => (
  <Text component="span" size="xs" fw={600} c="var(--text-primary)">{children}</Text>
);

/** The Tauto-hosted cluster: the default, or the fallback once a runner is enabled. */
function ManagedClusterPanel({
  host,
  source,
  isFallback,
  testing,
  onTest,
}: {
  host: string;
  source: string;
  isFallback: boolean;
  testing: boolean;
  onTest: () => void;
}) {
  return (
    <Paper withBorder radius="md" p="sm" className="bg-surface-2">
      <Group justify="space-between" wrap="nowrap" gap="sm">
        <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
          <ThemeIcon size={34} radius="md" variant="light" color="violet">
            <HiOutlineCloud size={18} />
          </ThemeIcon>
          <Box style={{ minWidth: 0 }}>
            <Group gap={6} wrap="nowrap">
              <Text fw={600} size="sm">Managed cluster</Text>
              <Badge size="xs" variant="light" color={isFallback ? 'gray' : 'violet'}>
                {isFallback ? 'Fallback' : 'Default'}
              </Badge>
            </Group>
            <Text size="xs" c="dimmed" truncate title={host}>
              Hosted by Tauto · billed per second of playbook execution ·{' '}
              {source === 'in-cluster' ? 'in-cluster' : host}
            </Text>
          </Box>
        </Group>
        <Tooltip label="Test connection">
          <ActionIcon
            variant="subtle"
            color="teal"
            onClick={onTest}
            loading={testing}
            aria-label="Test connection of the managed cluster"
          >
            <HiOutlineStatusOnline size={16} />
          </ActionIcon>
        </Tooltip>
      </Group>
    </Paper>
  );
}

function AddRunnerButton({
  namespace,
  canWrite,
  writeDisabledReason,
}: {
  namespace: string;
  canWrite: boolean;
  writeDisabledReason?: string;
}) {
  if (canWrite) {
    return (
      <Button
        component={Link}
        href={ROUTES.kubernetesCreate(namespace)}
        size="xs"
        variant="light"
        color="violet"
        leftSection={<HiOutlinePlus size={14} />}
      >
        Add runner
      </Button>
    );
  }
  return (
    <Tooltip label={writeDisabledReason ?? 'Read-only'}>
      {/* Disabled buttons swallow hover; the span keeps the tooltip reachable. */}
      <span tabIndex={0}>
        <Button size="xs" variant="light" color="violet" leftSection={<HiOutlinePlus size={14} />} disabled>
          Add runner
        </Button>
      </span>
    </Tooltip>
  );
}

interface KubernetesClusterCardProps {
  namespace: string;
  runners?: RunnersList;
  canWrite: boolean;
  writeDisabledReason?: string;
  k8s: ReturnType<typeof useK8sActions>;
}

/**
 * Body of the workspace "Infrastructure" section: the managed cluster, then the
 * external runners, each with how it is billed.
 */
export default function KubernetesClusterCard({
  namespace,
  runners,
  canWrite,
  writeDisabledReason,
  k8s,
}: KubernetesClusterCardProps) {
  const list = runners?.runners ?? [];
  const enabledCount = list.filter(k8s.isEnabled).length;
  const fallback = runners?.default;
  const writeProps = { canWrite, writeDisabledReason };

  return (
    <Stack gap="md">
      {fallback?.host ? (
        <ManagedClusterPanel
          host={fallback.host}
          source={fallback.default_source}
          isFallback={enabledCount > 0}
          testing={k8s.pending?.action === 'test' && k8s.pending.runner === null}
          onTest={() => k8s.handleTest(null)}
        />
      ) : (
        !list.length && (
          <CardInfoNotice variant="orange">
            No managed cluster is available. Runs cannot start until an <Strong>external runner</Strong> is
            added.
          </CardInfoNotice>
        )
      )}

      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
        <Box>
          <Text fw={600} size="sm">External runners</Text>
          <Text size="xs" c="dimmed">
            Your own clusters, billed a flat fee per run
            {list.length > 0 && ` · ${enabledCount} of ${list.length} enabled`}
          </Text>
        </Box>
        <AddRunnerButton namespace={namespace} {...writeProps} />
      </Group>

      {list.length ? (
        <SimpleGrid cols={{ base: 1, sm: 2, xl: 3 }} spacing="sm">
          {list.map((runner) => (
            <RunnerRow
              key={runner.id}
              {...writeProps}
              name={runner.name}
              host={runner.host}
              enabled={k8s.isEnabled(runner)}
              activeRuns={runner.active_runs}
              maxConcurrentRuns={runner.max_concurrent_runs}
              verifySsl={runner.verify_ssl}
              hasToken={runner.has_token}
              pending={k8s.pending}
              editHref={ROUTES.kubernetesEdit(namespace, runner.name)}
              onTest={() => k8s.handleTest(runner.name)}
              onToggle={() => k8s.handleToggle(runner)}
              onDelete={() => k8s.handleDelete(runner.name)}
            />
          ))}
        </SimpleGrid>
      ) : (
        <Paper radius="md" p="md" className="border border-dashed border-line bg-transparent">
          <Group justify="space-between" wrap="wrap" gap="sm">
            <Text size="sm" c="dimmed" className="[text-wrap:pretty]" style={{ flex: 1, minWidth: 220 }}>
              No external runner yet. Connect your own Kubernetes cluster to run plays there for a flat fee
              per run, whatever their duration.
            </Text>
            <SetupGuideButton
              guideId="kubernetes"
              label="How to connect a cluster"
              ctx={{ namespace, ...writeProps }}
            />
          </Group>
        </Paper>
      )}

      {list.length > 0 && (
        <CardInfoNotice variant={enabledCount ? 'violet' : 'neutral'}>
          {enabledCount ? (
            <>
              &quot;Auto&quot; plays run on the <Strong>least busy</Strong> enabled runner. Set a play to{' '}
              <Strong>Managed cluster</Strong> to keep it billed per second.
            </>
          ) : (
            <>
              No runner is <Strong>enabled</Strong>, so every play runs on the managed cluster.
            </>
          )}
        </CardInfoNotice>
      )}
    </Stack>
  );
}
