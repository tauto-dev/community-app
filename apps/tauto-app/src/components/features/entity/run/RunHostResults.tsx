'use client';

import Link from 'next/link';
import { Badge, Button, Code, Group, Stack, Text } from '@mantine/core';
import { TableCell, TableHead, TableHeadCell, TableLayout, TableRow } from '@tauto/ui';
import type { IconType } from 'react-icons';
import {
  HiOutlineCheckCircle,
  HiOutlineMinusCircle,
  HiOutlinePencil,
  HiOutlineRefresh,
  HiOutlineServer,
  HiOutlineStatusOffline,
  HiOutlineXCircle,
} from 'react-icons/hi';
import { ROUTES } from '@/config/constants';
import type { Run, RunRelatedResource } from '@/types';
import { RunSection } from './RunSection';
import { HostResult, Outcome, hostOutcome, failedHostsLimit } from './hostOutcome';

/** Worst first: the order of the summary, the bar and the rows. `css` is a `--color-status-*` key. */
const OUTCOMES: Array<{ key: Outcome; label: string; css: string; icon: IconType }> = [
  { key: 'failed', label: 'Failed', css: 'error', icon: HiOutlineXCircle },
  { key: 'unreachable', label: 'Unreachable', css: 'timeout', icon: HiOutlineStatusOffline },
  { key: 'changed', label: 'Changed', css: 'pending', icon: HiOutlinePencil },
  { key: 'ok', label: 'OK', css: 'success', icon: HiOutlineCheckCircle },
  { key: 'skipped', label: 'Skipped', css: 'unknown', icon: HiOutlineMinusCircle },
];

/** Recap counts; `css` colours a count above zero. */
const COLUMNS = [
  { key: 'ok', label: 'OK', css: 'success' },
  { key: 'changed', label: 'Changed', css: 'pending' },
  { key: 'failed', label: 'Failed', css: 'error' },
  { key: 'unreachable', label: 'Unreachable', css: 'timeout' },
  { key: 'skipped', label: 'Skipped', css: 'unknown' },
  { key: 'rescued', label: 'Rescued', css: 'pending' },
  { key: 'ignored', label: 'Ignored', css: 'pending' },
] as const;

const tint = (css: string) => ({
  color: `var(--color-status-${css}-text)`,
  backgroundColor: `var(--color-status-${css}-bg)`,
  borderColor: `var(--color-status-${css}-border)`,
});

/**
 * Ansible reports a host by its address; the run's snapshots hold the Tauto
 * host behind it. Same alias rule as the API (inventory_rendering.py).
 */
function hostsByAlias(run: Run): Map<string, RunRelatedResource> {
  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
  return new Map(
    (run.related_resources ?? [])
      .filter((r) => r.resource_type === 'hosts')
      .map((r) => [text(r.snapshot.ip) || text(r.snapshot.hostname) || r.resource_name, r]),
  );
}

function HostCell({ namespace, alias, host }: { namespace: string; alias: string; host?: RunRelatedResource }) {
  if (!host) return <span className="font-mono text-sm">{alias}</span>;
  return (
    <>
      {host.exists ? (
        <Link
          href={ROUTES.entityGet(namespace, 'hosts', host.resource_name)}
          className="text-sm font-semibold hover:underline"
          style={{ color: 'var(--text-brand)' }}
        >
          {host.resource_name}
        </Link>
      ) : (
        <Text size="sm" fw={600}>{host.resource_name}</Text>
      )}
      {alias !== host.resource_name && (
        <Text size="xs" c="dimmed" className="font-mono">{alias}</Text>
      )}
    </>
  );
}

/** How many hosts ended in each state, as labels and as shares of one bar. */
function OutcomeSummary({ results }: { results: HostResult[] }) {
  const groups = OUTCOMES.map((o) => ({
    ...o,
    count: results.filter((r) => hostOutcome(r) === o.key).length,
  })).filter((o) => o.count > 0);
  return (
    <Stack gap="xs">
      <Group gap="xs">
        <Text size="sm" fw={600} mr={4}>
          {results.length} {results.length === 1 ? 'host' : 'hosts'}
        </Text>
        {groups.map(({ key, label, css, icon: Icon, count }) => (
          <Badge key={key} size="lg" tt="none" leftSection={<Icon size={14} aria-hidden />} style={tint(css)}>
            {count} {label}
          </Badge>
        ))}
      </Group>
      <div aria-hidden className="flex h-2 gap-0.5 overflow-hidden rounded-full">
        {groups.map(({ key, css, count }) => (
          <div
            key={key}
            className="min-w-2"
            style={{ flex: `${count} 1 0`, backgroundColor: `var(--color-status-${css})` }}
          />
        ))}
      </div>
    </Stack>
  );
}

function ResultsTable({ namespace, run, results }: { namespace: string; run: Run; results: HostResult[] }) {
  const hosts = hostsByAlias(run);
  const rows = OUTCOMES.flatMap((outcome) =>
    results.filter((r) => hostOutcome(r) === outcome.key).map((r) => ({ r, outcome })),
  );
  return (
    <TableLayout framed={false} label="Results per host">
      <TableHead>
        <TableHeadCell>Host</TableHeadCell>
        <TableHeadCell>Result</TableHeadCell>
        {COLUMNS.map((c) => (
          <TableHeadCell key={c.key} align="right">{c.label}</TableHeadCell>
        ))}
      </TableHead>
      {/* One tbody per row, like the entity tables: the last one drops its border. */}
      {rows.map(({ r, outcome: { label, css, icon: Icon } }, index) => (
        <tbody key={r.host}>
          <TableRow index={index}>
            <TableCell className="whitespace-nowrap">
              <HostCell namespace={namespace} alias={r.host} host={hosts.get(r.host)} />
            </TableCell>
            <TableCell>
              <Badge tt="none" miw="max-content" leftSection={<Icon size={12} aria-hidden />} style={tint(css)}>
                {label}
              </Badge>
            </TableCell>
            {COLUMNS.map((c) => (
              <TableCell key={c.key} align="right" className="tabular-nums">
                <Text
                  span
                  size="sm"
                  fw={r[c.key] > 0 ? 700 : 400}
                  c={r[c.key] > 0 ? `var(--color-status-${c.css}-text)` : 'dimmed'}
                >
                  {r[c.key]}
                </Text>
              </TableCell>
            ))}
          </TableRow>
        </tbody>
      ))}
    </TableLayout>
  );
}

/** PLAY RECAP per host, plus what this run was launched from (commit, overrides). */
export function RunHostResults({
  namespace,
  run,
  onRerunFailed,
}: {
  namespace: string;
  run: Run;
  /** Set when a rerun is possible now (finished run, play still there) */
  onRerunFailed?: (limit: string) => void;
}) {
  const results = run.host_results ?? [];
  const failedLimit = failedHostsLimit(run);
  // Survey answers listed one by one (secrets come back masked from the API).
  const { survey_answers: answers, ...options } = (run.launch_overrides ?? {}) as Record<
    string,
    unknown
  >;
  const overrides = [
    ...Object.entries(options),
    ...Object.entries((answers as Record<string, unknown> | null) ?? {}),
  ];
  if (!results.length && !run.scm_revision && !overrides.length) return null;

  return (
    <RunSection
      title="Host results"
      description="What the playbook did on each host, from Ansible's PLAY RECAP."
      icon={<HiOutlineServer size={20} />}
      aside={failedLimit && onRerunFailed && (
        <Button
          size="xs"
          variant="light"
          color="red"
          leftSection={<HiOutlineRefresh size={14} />}
          onClick={() => onRerunFailed(failedLimit)}
        >
          Rerun failed hosts
        </Button>
      )}
    >
      <Stack gap="md">
        {results.length > 0 ? (
          <>
            <OutcomeSummary results={results} />
            <ResultsTable namespace={namespace} run={run} results={results} />
          </>
        ) : (
          <Text size="sm" c="dimmed">
            No per-host results yet. They appear when the playbook finishes on a current runner image.
          </Text>
        )}
        {(run.scm_revision || overrides.length > 0) && (
          <Group gap="lg" wrap="wrap">
            {run.scm_revision && (
              <Text size="sm">
                Commit <Code>{run.scm_revision.slice(0, 12)}</Code>
              </Text>
            )}
            {overrides.length > 0 && (
              <Text size="sm">
                Launched with{' '}
                {overrides.map(([key, value]) => (
                  <Code key={key} mr={4}>
                    {key}={String(value)}
                  </Code>
                ))}
              </Text>
            )}
          </Group>
        )}
      </Stack>
    </RunSection>
  );
}
