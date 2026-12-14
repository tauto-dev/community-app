import { LocalTime } from '@/components/ui/data-display/LocalTime';
import Link from 'next/link';
import { Badge, Paper, Stack, Text, Group } from '@mantine/core';
import {
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineExclamationCircle,
  HiOutlineQuestionMarkCircle,
} from 'react-icons/hi';
import type { ReactNode } from 'react';
import { getHostFacts } from '@/server/services/api.service';
import { ROUTES } from '@/config/constants';
import { formatDuration } from '@/lib/utils/duration';
import IpAddressCell from '@/components/ui/cells/IpAddress';
import type { OsEolStatus } from '@/types';

const EOL_BADGE: Record<OsEolStatus, { color: string; label: string; icon: ReactNode }> = {
  supported: { color: 'teal', label: 'Up to date', icon: <HiOutlineCheckCircle size={13} /> },
  approaching: {
    color: 'yellow',
    label: 'Nearing end of life',
    icon: <HiOutlineClock size={13} />,
  },
  eol: { color: 'red', label: 'Out of date', icon: <HiOutlineExclamationCircle size={13} /> },
  unknown: {
    color: 'gray',
    label: 'Unknown',
    icon: <HiOutlineQuestionMarkCircle size={13} />,
  },
};

const GATHER_FACTS_HINT =
  'It fills in automatically after a play runs against this host, unless the playbook sets gather_facts: false.';

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <Group justify="space-between" wrap="nowrap" gap="xl">
      <Text size="xs" c="dimmed" tt="uppercase" style={{ letterSpacing: '0.04em' }}>
        {label}
      </Text>
      <Text size="sm" style={{ color: 'var(--text-primary)', textAlign: 'right' }}>
        {value}
      </Text>
    </Group>
  );
}

export default async function HostSystemCard({
  namespace,
  name,
}: {
  namespace: string;
  name: string;
}) {
  const facts = await getHostFacts(namespace, name);

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <Group justify="space-between">
          <Text fw={600} size="sm" style={{ color: 'var(--text-primary)' }}>
            System
          </Text>
          {facts?.eol_status && (
            <Badge
              color={EOL_BADGE[facts.eol_status].color}
              variant="light"
              size="sm"
              leftSection={EOL_BADGE[facts.eol_status].icon}
            >
              {EOL_BADGE[facts.eol_status].label}
            </Badge>
          )}
        </Group>

        {!facts ? (
          <Text size="sm" c="dimmed">
            No system data gathered yet. {GATHER_FACTS_HINT}
          </Text>
        ) : (
          <Stack gap={6}>
            <Row
              label="Operating system"
              value={[facts.os_name, facts.os_version].filter(Boolean).join(' ') || null}
            />
            <Row label="OS family" value={facts.os_family} />
            <Row label="Kernel" value={facts.kernel} />
            <Row label="Architecture" value={facts.arch} />
            <Row
              label="Uptime"
              value={
                typeof facts.uptime_seconds === 'number'
                  ? formatDuration(facts.uptime_seconds)
                  : null
              }
            />
            <Row
              label="Tailscale IP"
              value={facts.tailscale_ip ? <IpAddressCell value={facts.tailscale_ip} /> : null}
            />
            <Row
              label="End of life"
              value={facts.eol_date ? <LocalTime value={facts.eol_date} options={{ dateStyle: 'medium', timeZone: 'UTC' }} /> : null}
            />
            <Row
              label="Gathered"
              value={
                facts.gathered_at ? (
                  <>
                    <LocalTime value={facts.gathered_at} />
                    {facts.last_run_name && (
                      <>
                        {' · '}
                        <Link
                          href={ROUTES.entityGet(namespace, 'runs', facts.last_run_name)}
                          style={{ color: 'var(--color-brand-600)' }}
                        >
                          {facts.last_run_name}
                        </Link>
                      </>
                    )}
                  </>
                ) : null
              }
            />
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
