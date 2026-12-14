import { LocalTime } from '@/components/ui/data-display/LocalTime';
import Link from 'next/link';
import { Code, Paper, Stack, Text, Group } from '@mantine/core';
import { getHostFactHistory } from '@/server/services/api.service';
import { ROUTES } from '@/config/constants';

function show(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

/** What runs changed in this host's gathered facts, newest first. */
export default async function HostFactHistory({
  namespace,
  name,
}: {
  namespace: string;
  name: string;
}) {
  const history = await getHostFactHistory(namespace, name);
  if (!history.length) return null;

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <Text fw={600} size="sm" style={{ color: 'var(--text-primary)' }}>
          System history
        </Text>
        <Stack gap="xs" component="ol" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {history.map((entry) => (
            <Stack key={entry.id} gap={4} component="li">
              <Group gap={6}>
                <Text size="xs" c="dimmed">
                  {entry.gathered_at && <LocalTime value={entry.gathered_at} />}
                </Text>
                {entry.run_name && (
                  <Link
                    href={ROUTES.entityGet(namespace, 'runs', entry.run_name)}
                    style={{ color: 'var(--color-brand-600)', fontSize: 'var(--mantine-font-size-xs)' }}
                  >
                    {entry.run_name}
                  </Link>
                )}
              </Group>
              {entry.changes?.length ? (
                entry.changes.map((c) => (
                  <Text key={c.key} size="sm">
                    <Code>{c.key}</Code> {show(c.before)} → {show(c.after)}
                  </Text>
                ))
              ) : (
                <Text size="sm" c="dimmed">First system data gathered</Text>
              )}
            </Stack>
          ))}
        </Stack>
      </Stack>
    </Paper>
  );
}
