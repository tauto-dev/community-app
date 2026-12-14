import { ActionIcon, Badge, Button, Group, ScrollArea, Stack, Text, Timeline, Tooltip } from '@mantine/core';
import { HiOutlineLink, HiOutlinePencil, HiOutlineSwitchHorizontal, HiOutlineUser } from 'react-icons/hi';
import type { ResourceVersion } from '@/types/entities';
import { VERSION_HISTORY_TIMELINE_MAX_HEIGHT } from './VersionHistory.constants';
import { formatVersionDate, getVersionActionMeta } from './VersionHistory.utils';

interface Props {
  versions: ResourceVersion[];
  comparingRevision: number | null;
  effectiveCurrentRevision: number;
  isManageMode: boolean;
  diffCount: number;
  canRestore: boolean;
  restoringRevision: number | null;
  fillHeight?: boolean;
  onOpenCompare: (revision: number) => void;
  onCopyRevisionLink: (revision: number) => void;
  onOpenRevisionInEditForm: (revision: number) => void;
  onRestore: (revision: number) => void;
}

function getRevisionContainerStyle(revision: number, comparingRevision: number | null, effectiveCurrentRevision: number) {
  return {
    borderRadius: '8px',
    background:
      revision === comparingRevision
        ? 'var(--mantine-color-cyan-0)'
        : revision === effectiveCurrentRevision
          ? 'var(--mantine-color-indigo-0)'
          : undefined,
    border:
      revision === comparingRevision
        ? '1px solid var(--mantine-color-cyan-3)'
        : revision === effectiveCurrentRevision
          ? '1px solid var(--mantine-color-indigo-3)'
          : '1px solid transparent',
  };
}

export default function VersionHistoryTimeline({
  versions,
  comparingRevision,
  effectiveCurrentRevision,
  isManageMode,
  diffCount,
  canRestore,
  restoringRevision,
  fillHeight,
  onOpenCompare,
  onCopyRevisionLink,
  onOpenRevisionInEditForm,
  onRestore,
}: Props) {
  const scrollProps = fillHeight
    ? { className: 'flex-1 min-h-0' }
    : { mah: VERSION_HISTORY_TIMELINE_MAX_HEIGHT };

  return (
    <ScrollArea.Autosize {...scrollProps}>
      <Timeline active={0} bulletSize={20} lineWidth={2}>
        {versions.map((version) => {
          const actionMeta = getVersionActionMeta(version.action);

          return (
            <Timeline.Item
              key={version.id}
              bullet={<Text size="xs" fw={700}>{version.revision}</Text>}
              color={actionMeta.color}
            >
              <Group
                justify="space-between"
                wrap="nowrap"
                gap="xs"
                p="xs"
                style={getRevisionContainerStyle(version.revision, comparingRevision, effectiveCurrentRevision)}
              >
                <Stack gap={2}>
                  <Group gap="xs">
                    <Badge size="xs" variant="light" color={actionMeta.color}>
                      {actionMeta.label}
                    </Badge>
                    <Text size="xs" c="dimmed">
                      Rev {version.revision}
                    </Text>
                    {version.revision === effectiveCurrentRevision && (
                      <Badge size="xs" color="indigo" variant="filled">
                        Active
                      </Badge>
                    )}
                    {version.revision === comparingRevision && (
                      <Badge size="xs" color="cyan" variant="filled">
                        Target
                      </Badge>
                    )}
                    {isManageMode && diffCount > 0 && comparingRevision === version.revision && (
                      <Badge size="xs" color="blue" variant="light">{diffCount} changed</Badge>
                    )}
                  </Group>
                  <Group gap={4}>
                    <HiOutlineUser size={12} className="text-content-muted" />
                    <Text size="xs" c="dimmed">
                      {version.changed_by || 'system'}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {version.changed_at ? formatVersionDate(version.changed_at) : ''}
                    </Text>
                  </Group>
                </Stack>

                {isManageMode && (
                  <Group gap={6}>
                    <Tooltip label="Compare with current resource">
                      <ActionIcon variant="light" color="blue" onClick={() => onOpenCompare(version.revision)}>
                        <HiOutlineSwitchHorizontal size={14} />
                      </ActionIcon>
                    </Tooltip>

                    <Tooltip label="Copy revision link">
                      <ActionIcon variant="light" color="gray" onClick={() => onCopyRevisionLink(version.revision)}>
                        <HiOutlineLink size={14} />
                      </ActionIcon>
                    </Tooltip>

                    {canRestore && (
                      <Tooltip label="Load this revision in edit form">
                        <ActionIcon variant="light" color="grape" onClick={() => onOpenRevisionInEditForm(version.revision)}>
                          <HiOutlinePencil size={14} />
                        </ActionIcon>
                      </Tooltip>
                    )}

                    {canRestore && version.revision !== effectiveCurrentRevision && (
                      <Button
                        size="compact-xs"
                        variant="subtle"
                        color="orange"
                        loading={restoringRevision === version.revision}
                        onClick={() => onRestore(version.revision)}
                      >
                        Apply
                      </Button>
                    )}
                  </Group>
                )}
              </Group>
            </Timeline.Item>
          );
        })}
      </Timeline>
    </ScrollArea.Autosize>
  );
}