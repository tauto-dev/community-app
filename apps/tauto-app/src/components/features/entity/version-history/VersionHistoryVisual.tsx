import { Badge, Group, Paper, ScrollArea, Stack, Text, ThemeIcon } from '@mantine/core';
import { HiOutlineClock, HiOutlineUser } from 'react-icons/hi';
import type { ResourceVersion } from '@/types/entities';
import { VERSION_HISTORY_TIMELINE_MAX_HEIGHT } from './VersionHistory.constants';
import { formatVersionDate, getVersionActionMeta } from './VersionHistory.utils';

interface Props {
  versions: ResourceVersion[];
  effectiveCurrentRevision: number;
  fillHeight?: boolean;
}

export default function VersionHistoryVisual({ versions, effectiveCurrentRevision, fillHeight }: Props) {
  const scrollProps = fillHeight
    ? { className: 'flex-1 min-h-0' }
    : { mah: VERSION_HISTORY_TIMELINE_MAX_HEIGHT };

  return (
    <ScrollArea.Autosize {...scrollProps}>
      <Stack gap="sm">
        {versions.map((version, index) => {
          const actionMeta = getVersionActionMeta(version.action);
          const isActive = version.revision === effectiveCurrentRevision;
          const isLatest = index === 0;

          return (
            <Paper
              key={version.id}
              withBorder
              radius="lg"
              p="md"
              className="relative overflow-hidden bg-gradient-to-br from-surface to-surface-2"
              style={{
                borderColor: isActive ? 'var(--mantine-color-indigo-3)' : undefined,
                boxShadow: isActive ? '0 0 0 1px var(--mantine-color-indigo-2) inset' : undefined,
              }}
            >
              <div
                aria-hidden
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 4,
                  background: `var(--mantine-color-${actionMeta.color}-5)`,
                }}
              />

              <Group justify="space-between" align="flex-start" gap="xs" wrap="nowrap">
                <Stack gap={6}>
                  <Group gap={6}>
                    <Badge size="sm" variant="filled" color={actionMeta.color}>
                      {actionMeta.label}
                    </Badge>
                    <Badge size="sm" variant="light" color="gray">
                      Rev {version.revision}
                    </Badge>
                    {isLatest && (
                      <Badge size="sm" variant="light" color="cyan">
                        Latest
                      </Badge>
                    )}
                    {isActive && (
                      <Badge size="sm" variant="filled" color="indigo">
                        Active
                      </Badge>
                    )}
                  </Group>

                  <Group gap={12} c="dimmed">
                    <Group gap={4}>
                      <HiOutlineUser size={13} />
                      <Text size="xs">{version.changed_by || 'system'}</Text>
                    </Group>
                    <Group gap={4}>
                      <HiOutlineClock size={13} />
                      <Text size="xs">{version.changed_at ? formatVersionDate(version.changed_at) : 'Unknown time'}</Text>
                    </Group>
                  </Group>
                </Stack>

                <ThemeIcon size="lg" radius="xl" variant="light" color={actionMeta.color}>
                  <Text size="xs" fw={700}>{version.revision}</Text>
                </ThemeIcon>
              </Group>
            </Paper>
          );
        })}
      </Stack>
    </ScrollArea.Autosize>
  );
}
