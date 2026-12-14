'use client';

import {
  ActionIcon,
  Badge,
  Group,
  Loader,
  Paper,
  Pagination,
  Text,
  Tooltip,
} from '@mantine/core';
import {
  HiOutlineClock,
  HiOutlineRefresh,
} from 'react-icons/hi';
import VersionCompareDrawer from './VersionCompareDrawer';
import VersionHistoryTimeline from './VersionHistoryTimeline';
import VersionHistoryVisual from './VersionHistoryVisual';
import { useVersionHistory } from './useVersionHistory';
import { VERSION_PAGE_SIZE } from './useVersionHistoryData';

interface Props {
  namespace: string;
  name: string;
  entityGroup: string;
  currentResource: Record<string, unknown>;
  mode?: 'view' | 'manage';
}

function VersionHistoryHeader({ total, currentRevision, onRefresh }: { total: number; currentRevision: number; onRefresh: () => void }) {
  return (
    <Group justify="space-between" mb="sm">
      <Group gap="xs">
        <HiOutlineClock size={18} />
        <Text fw={600} size="sm">
          Version History
        </Text>
        <Badge size="sm" variant="light" color="gray">
          {total}
        </Badge>
        {currentRevision > 0 && (
          <Badge size="sm" variant="filled" color="indigo">
            Current Rev {currentRevision}
          </Badge>
        )}
      </Group>
      <Tooltip label="Refresh">
        <ActionIcon variant="subtle" size="sm" onClick={onRefresh}>
          <HiOutlineRefresh size={14} />
        </ActionIcon>
      </Tooltip>
    </Group>
  );
}

/** Which revision is live, and (when managing) which one is picked for compare. */
function RevisionLegend({
  currentRevision,
  comparingRevision,
  manage,
}: {
  currentRevision: number;
  comparingRevision: number | null;
  manage: boolean;
}) {
  return (
    <Paper
      withBorder
      radius="md"
      p="xs"
      mb="sm"
      className="bg-gradient-to-r from-brand-50/70 to-cyan-50/70 dark:from-brand-950/20 dark:to-cyan-950/20"
    >
      <Group justify="space-between" wrap="wrap" gap="xs">
        <Group gap="xs">
          <Badge color="indigo" variant="filled">Current</Badge>
          <Text size="xs" c="dimmed">
            Rev {currentRevision || '—'} is currently active
          </Text>
        </Group>
        {manage && (
          <Group gap="xs">
            <Badge color="cyan" variant="filled">Target</Badge>
            <Text size="xs" c="dimmed">
              {comparingRevision ? `Rev ${comparingRevision} selected for compare` : 'Select a revision to compare'}
            </Text>
          </Group>
        )}
      </Group>
    </Paper>
  );
}

export default function VersionHistory({ namespace, name, entityGroup, currentResource, mode = 'view' }: Props) {
  const {
    isVersioned,
    isManageMode,
    versions,
    total,
    loading,
    error,
    canRestore,
    restoring,
    comparingRevision,
    drawerOpened,
    setDrawerOpened,
    effectiveCurrentRevision,
    selectedVersion,
    selectedSnapshot,
    diffRows,
    changedFieldNames,
    previousRevision,
    nextRevision,
    loadVersions,
    openCompare,
    openRevisionInEditForm,
    handleRestore,
    copyRevisionLink,
    page,
    setPage,
  } = useVersionHistory({ namespace, name, entityGroup, currentResource, mode });

  if (!isVersioned) return null;

  return (
    <Paper withBorder radius="md" p="md" className="flex-1 flex flex-col min-h-0">
      <VersionHistoryHeader total={total} currentRevision={effectiveCurrentRevision} onRefresh={loadVersions} />
      <RevisionLegend
        currentRevision={effectiveCurrentRevision}
        comparingRevision={comparingRevision}
        manage={isManageMode}
      />

      {loading ? (
        <Group justify="center" py="md">
          <Loader size="sm" />
        </Group>
      ) : error ? (
        <Text size="sm" c="red" ta="center" py="md">
          {error}
        </Text>
      ) : versions.length === 0 ? (
        <Text size="sm" c="dimmed" ta="center" py="md">
          No version history available
        </Text>
      ) : isManageMode ? (
        <VersionHistoryTimeline
          fillHeight
          versions={versions}
          comparingRevision={comparingRevision}
          effectiveCurrentRevision={effectiveCurrentRevision}
          isManageMode={isManageMode}
          diffCount={diffRows.length}
          canRestore={canRestore}
          restoringRevision={restoring}
          onOpenCompare={(revision) => { void openCompare(revision); }}
          onCopyRevisionLink={(revision) => { void copyRevisionLink(revision); }}
          onOpenRevisionInEditForm={openRevisionInEditForm}
          onRestore={(revision) => { void handleRestore(revision); }}
        />
      ) : (
        <VersionHistoryVisual
          fillHeight
          versions={versions}
          effectiveCurrentRevision={effectiveCurrentRevision}
        />
      )}

      {total > VERSION_PAGE_SIZE && (
        <Pagination
          mt="sm"
          value={page}
          onChange={setPage}
          total={Math.ceil(total / VERSION_PAGE_SIZE)}
          aria-label="Version history pages"
        />
      )}

      {isManageMode && (
        <VersionCompareDrawer
          opened={drawerOpened}
          onClose={() => setDrawerOpened(false)}
          comparingRevision={comparingRevision}
          selectedVersionLoaded={Boolean(selectedVersion)}
          selectedSnapshot={selectedSnapshot}
          currentResource={currentResource}
          effectiveCurrentRevision={effectiveCurrentRevision}
          previousRevision={previousRevision}
          nextRevision={nextRevision}
          diffCount={diffRows.length}
          changedFieldNames={changedFieldNames}
          canRestore={canRestore}
          restoringRevision={restoring}
          onOpenCompare={(revision) => { void openCompare(revision); }}
          onCopyRevisionLink={(revision) => { void copyRevisionLink(revision); }}
          onRestore={(revision) => { void handleRestore(revision); }}
        />
      )}
    </Paper>
  );
}
