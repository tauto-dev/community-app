'use client';

import Link from 'next/link';
import { Badge, Code, Group, Stack, Table, Text } from '@mantine/core';
import { HiOutlineShieldCheck } from 'react-icons/hi';
import { ROUTES } from '@/config/constants';
import type { Run } from '@/types';
import { RunSection } from './RunSection';

type Drift = NonNullable<Run['drift']>;
type HostDrift = Drift['hosts'][number];

const STATE: Record<HostDrift['state'], { label: string; color: string }> = {
  new: { label: 'New drift', color: 'red' },
  ongoing: { label: 'Still drifted', color: 'yellow' },
  resolved: { label: 'Resolved', color: 'teal' },
  failed: { label: 'Not checked', color: 'gray' },
  clean: { label: 'Compliant', color: 'teal' },
};

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

function Tasks({ host }: { host: HostDrift }) {
  if (!host.tasks?.length && !host.tasks_gone?.length) {
    return <Text size="sm" c="dimmed">{host.changed > 0 ? `${plural(host.changed, 'change')}` : '—'}</Text>;
  }
  const added = new Set(host.tasks_added ?? []);
  return (
    <Stack gap={4}>
      {(host.tasks ?? []).map((task) => (
        <Group key={task} gap={6} wrap="nowrap">
          <Code>{task}</Code>
          {added.has(task) && <Badge size="xs" color="red" variant="light">new</Badge>}
        </Group>
      ))}
      {(host.tasks_gone ?? []).map((task) => (
        <Text key={task} size="xs" c="dimmed" td="line-through">{task}</Text>
      ))}
    </Stack>
  );
}

/** A check run compared with the previous check run of its play (API: RunOut.drift). */
export function RunDriftReport({ namespace, run }: { namespace: string; run: Run }) {
  const drift = run.drift;
  if (!drift) return null;
  // Compliant hosts that were compliant before say nothing new: count them only.
  const shown = drift.hosts.filter((h) => h.state !== 'clean');
  const clean = drift.hosts.length - shown.length;

  return (
    <RunSection
      title="Drift report"
      description="This run used check mode: a host Ansible would change has drifted from the playbook."
      icon={<HiOutlineShieldCheck size={20} />}
    >
      <Stack gap="sm">
        <Text size="sm">
          {drift.drifted ? <b>{plural(drift.drifted, 'host')} drifted</b> : <b>No drift</b>}
          {drift.new > 0 && ` · ${drift.new} new`}
          {drift.resolved > 0 && ` · ${drift.resolved} resolved`}
          {clean > 0 && ` · ${clean} compliant`}
          {' · '}
          {drift.baseline_run ? (
            <>
              compared with{' '}
              <Link
                href={ROUTES.entityGet(namespace, 'runs', drift.baseline_run)}
                style={{ color: 'var(--color-brand-600)' }}
              >
                {drift.baseline_run}
              </Link>
            </>
          ) : (
            'first check run of this play, nothing to compare with'
          )}
        </Text>
        {shown.length > 0 && (
          <Table.ScrollContainer minWidth={560}>
            <Table verticalSpacing="xs" highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Host</Table.Th>
                  <Table.Th>State</Table.Th>
                  <Table.Th ta="right">Changes</Table.Th>
                  <Table.Th>Tasks that would change</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {shown.map((h) => (
                  <Table.Tr key={h.host}>
                    <Table.Td className="whitespace-nowrap font-mono text-sm">{h.host}</Table.Td>
                    <Table.Td>
                      <Badge color={STATE[h.state].color} variant="light">{STATE[h.state].label}</Badge>
                    </Table.Td>
                    <Table.Td ta="right" className="tabular-nums whitespace-nowrap">
                      {h.changed}
                      {h.baseline_changed != null && h.baseline_changed !== h.changed && (
                        <Text span size="xs" c="dimmed"> (was {h.baseline_changed})</Text>
                      )}
                    </Table.Td>
                    <Table.Td><Tasks host={h} /></Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Stack>
    </RunSection>
  );
}
