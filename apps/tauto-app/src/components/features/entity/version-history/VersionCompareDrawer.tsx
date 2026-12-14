import { ActionIcon, Alert, Badge, Button, Divider, Drawer, Group, Loader, Paper, Stack, Text, Tooltip } from '@mantine/core';
import { HiOutlineChevronLeft, HiOutlineChevronRight, HiOutlineDocumentDuplicate, HiOutlineLink } from 'react-icons/hi';
import DiffViewer from './diff/DiffViewer';
import { VERSION_HISTORY_CHANGED_FIELDS_LIMIT } from './VersionHistory.constants';

interface Props {
  opened: boolean;
  onClose: () => void;
  comparingRevision: number | null;
  selectedVersionLoaded: boolean;
  selectedSnapshot: Record<string, unknown>;
  currentResource: Record<string, unknown>;
  effectiveCurrentRevision: number;
  previousRevision: number | null;
  nextRevision: number | null;
  diffCount: number;
  changedFieldNames: string[];
  canRestore: boolean;
  restoringRevision: number | null;
  onOpenCompare: (revision: number) => void;
  onCopyRevisionLink: (revision: number) => void;
  onRestore: (revision: number) => void;
}

export default function VersionCompareDrawer({
  opened,
  onClose,
  comparingRevision,
  selectedVersionLoaded,
  selectedSnapshot,
  currentResource,
  effectiveCurrentRevision,
  previousRevision,
  nextRevision,
  diffCount,
  changedFieldNames,
  canRestore,
  restoringRevision,
  onOpenCompare,
  onCopyRevisionLink,
  onRestore,
}: Props) {
  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size="xl"
      styles={{ body: { display: 'flex', flexDirection: 'column', overflow: 'hidden' } }}
      title={
        <Group gap="xs">
          <HiOutlineDocumentDuplicate size={16} />
          <Text fw={600}>Revision Compare</Text>
          {comparingRevision ? (
            <Badge color="blue" variant="filled">Rev {comparingRevision}</Badge>
          ) : null}
        </Group>
      }
    >
      {!comparingRevision ? null : !selectedVersionLoaded ? (
        <Group justify="center" py="xl">
          <Loader size="sm" />
        </Group>
      ) : (
        <Stack gap="md" style={{ flex: 1, minHeight: 0 }}>
          <Paper
            p="sm"
            withBorder
            radius="md"
            style={{ position: 'sticky', top: 0, zIndex: 10, background: 'var(--mantine-color-body)' }}
          >
            <Group justify="space-between" wrap="nowrap">
              <Group gap="xs">
                <Badge color="indigo" variant="filled">Current Rev {effectiveCurrentRevision}</Badge>
                <Badge color="cyan" variant="filled">Target Rev {comparingRevision}</Badge>
                <Badge color="grape" variant="light">{diffCount} changed</Badge>
              </Group>
              <Group gap={6}>
                <Tooltip label="Older revision">
                  <ActionIcon
                    variant="light"
                    disabled={!previousRevision}
                    onClick={() => previousRevision && onOpenCompare(previousRevision)}
                  >
                    <HiOutlineChevronLeft size={14} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Newer revision">
                  <ActionIcon
                    variant="light"
                    disabled={!nextRevision}
                    onClick={() => nextRevision && onOpenCompare(nextRevision)}
                  >
                    <HiOutlineChevronRight size={14} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Copy revision link">
                  <ActionIcon variant="light" onClick={() => comparingRevision && onCopyRevisionLink(comparingRevision)}>
                    <HiOutlineLink size={14} />
                  </ActionIcon>
                </Tooltip>
              </Group>
            </Group>
            {diffCount > 0 && (
              <Group gap={6} mt="xs">
                {changedFieldNames.slice(0, VERSION_HISTORY_CHANGED_FIELDS_LIMIT).map((field) => (
                  <Badge key={field} size="xs" variant="light" color="blue">{field}</Badge>
                ))}
                {changedFieldNames.length > VERSION_HISTORY_CHANGED_FIELDS_LIMIT && (
                  <Badge size="xs" variant="outline" color="gray">+{changedFieldNames.length - VERSION_HISTORY_CHANGED_FIELDS_LIMIT} more</Badge>
                )}
              </Group>
            )}
          </Paper>

          {!canRestore && (
            <Alert color="blue" variant="light">
              You have read access to history. Write access is required to restore or load a revision in the editor.
            </Alert>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            {diffCount === 0 ? (
              <Alert color="green" variant="light">
                No differences with current resource state.
              </Alert>
            ) : (
              <DiffViewer
                previousResource={selectedSnapshot}
                currentResource={currentResource}
                targetRevision={comparingRevision}
                currentRevision={effectiveCurrentRevision}
              />
            )}
          </div>

          {canRestore && comparingRevision && (
            <>
              <Divider my="xs" />
              <Group justify="flex-end">
                {comparingRevision !== effectiveCurrentRevision && (
                  <Button
                    variant="filled"
                    color="orange"
                    loading={restoringRevision === comparingRevision}
                    onClick={() => onRestore(comparingRevision)}
                  >
                    Apply Revision
                  </Button>
                )}
              </Group>
            </>
          )}
        </Stack>
      )}
    </Drawer>
  );
}