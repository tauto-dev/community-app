import { useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Group,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { useRouter } from 'next/navigation';
import { restoreVersion } from '@/server/actions/version.actions';
import { toast } from '@/lib/notifications';
import { ROUTES } from '@/config/constants';
import {
  VERSIONED_ENTITY_GROUPS,
  VERSION_HISTORY_PREVIEW_FIELDS_LIMIT,
  VERSION_HISTORY_UNDO_AUTOCLOSE_MS,
} from './VersionHistory.constants';
import { buildFieldRows } from './VersionHistory.utils';
import { useVersionHistoryData } from './useVersionHistoryData';

interface UseVersionHistoryParams {
  namespace: string;
  name: string;
  entityGroup: string;
  currentResource: Record<string, unknown>;
  mode?: 'view' | 'manage';
}

export function useVersionHistory({ namespace, name, entityGroup, currentResource, mode = 'view' }: UseVersionHistoryParams) {
  const router = useRouter();
  // The restore in flight belongs to one entity: another entity's page never shows it.
  const scope = `${namespace}\n${name}\n${entityGroup}`;
  const [restoringIn, setRestoringIn] = useState<{ scope: string; revision: number } | null>(null);
  const restoring = restoringIn?.scope === scope ? restoringIn.revision : null;
  const setRestoring = (revision: number | null) =>
    setRestoringIn(revision === null ? null : { scope, revision });

  const isVersioned = VERSIONED_ENTITY_GROUPS.has(entityGroup);
  const isManageMode = mode === 'manage';

  const {
    versions, total, loading, error, canRestore, currentRevision, comparingRevision,
    drawerOpened, selectedVersion, loadVersions, ensureRevisionDetail, openCompare,
    setDrawerOpened, page, setPage, isCurrentScope,
  } = useVersionHistoryData(namespace, name, entityGroup, isVersioned);


  const effectiveCurrentRevision = currentRevision ?? versions.reduce(
    (max, v) => Math.max(max, v.revision),
    0,
  );

  const selectedSnapshot = useMemo<Record<string, unknown>>(
    () => selectedVersion?.snapshot ?? {},
    [selectedVersion],
  );
  const fieldRows = useMemo(
    () => buildFieldRows(currentResource, selectedSnapshot),
    [currentResource, selectedSnapshot],
  );
  const diffRows = useMemo(() => fieldRows.filter((row) => row.changed), [fieldRows]);
  const changedFieldNames = useMemo(() => diffRows.map((row) => row.key), [diffRows]);

  const currentIndex = comparingRevision
    ? versions.findIndex((v) => v.revision === comparingRevision)
    : -1;
  const previousRevision = currentIndex >= 0 && currentIndex < versions.length - 1
    ? versions[currentIndex + 1]?.revision ?? null
    : null;
  const nextRevision = currentIndex > 0
    ? versions[currentIndex - 1]?.revision ?? null
    : null;

  const getRevisionLink = (revision: number) => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}${ROUTES.entityGet(namespace, entityGroup, name)}?revision=${revision}`;
  };

  const copyRevisionLink = async (revision: number) => {
    try {
      const link = getRevisionLink(revision);
      if (!link) return;
      await navigator.clipboard.writeText(link);
      toast.success({ title: 'Link copied', message: `Revision ${revision} link copied to clipboard` });
    } catch {
      toast.error({ title: 'Copy failed', message: 'Could not copy revision link' });
    }
  };

  const openRevisionInEditForm = (revision: number) => {
    const editUrl = `${ROUTES.entityUpdate(namespace, entityGroup, name)}?revision=${revision}`;
    // Full load on purpose: router.push would hit the intercepted (.)update
    // modal instead of the standalone edit page.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(editUrl);
  };

  const handleRestore = async (revision: number) => {
    const detail = await ensureRevisionDetail(revision);
    if (!detail || !isCurrentScope()) return;
    const snapshot = detail?.snapshot ?? {};
    const restoreDiffRows = buildFieldRows(currentResource, snapshot).filter((row) => row.changed);
    const changedCount = restoreDiffRows.length;
    const previewFields = restoreDiffRows.slice(0, VERSION_HISTORY_PREVIEW_FIELDS_LIMIT).map((row) => row.key);
    const previousCurrentRevision = effectiveCurrentRevision || null;

    modals.openConfirmModal({
      title: 'Restore version',
      centered: true,
      children: (
        <Stack gap="sm">
          <Text size="sm">
            Restore <strong>{name}</strong> to revision <strong>{revision}</strong>?
            This creates a new revision and makes this snapshot active.
          </Text>
          <Alert color="orange" variant="light" title="Impact summary">
            <Text size="sm">This restore will overwrite {changedCount} field{changedCount === 1 ? '' : 's'}.</Text>
            {previewFields.length > 0 && (
              <Group gap={6} mt={8}>
                {previewFields.map((field) => (
                  <Badge key={field} size="xs" variant="light" color="orange">{field}</Badge>
                ))}
                {changedCount > previewFields.length && (
                  <Badge size="xs" variant="outline" color="gray">+{changedCount - previewFields.length} more</Badge>
                )}
              </Group>
            )}
          </Alert>
        </Stack>
      ),
      labels: { confirm: 'Restore', cancel: 'Cancel' },
      confirmProps: { color: 'orange' },
      onConfirm: async () => {
        if (!isCurrentScope()) return;
        setRestoring(revision);
        const result = await restoreVersion(entityGroup, name, revision, namespace);
        if (!isCurrentScope()) return;
        setRestoring(null);
        if (result.success) {
          toast.success({ title: 'Version restored', message: result.message ?? `Restored to revision ${revision}` });

          if (previousCurrentRevision && previousCurrentRevision !== revision) {
            const notificationId = `undo-restore-${Date.now()}`;
            notifications.show({
              id: notificationId,
              autoClose: VERSION_HISTORY_UNDO_AUTOCLOSE_MS,
              color: 'blue',
              title: 'Undo available for 15s',
              message: (
                <Group justify="space-between" gap="xs" wrap="nowrap">
                  <Text size="sm">Revert to previous active revision {previousCurrentRevision}.</Text>
                  <Button
                    size="compact-xs"
                    variant="light"
                    onClick={async () => {
                      if (!isCurrentScope()) return;
                      const undo = await restoreVersion(entityGroup, name, previousCurrentRevision, namespace);
                      if (!isCurrentScope()) return;
                      if (undo.success) {
                        notifications.hide(notificationId);
                        toast.success({ title: 'Restore undone', message: `Back to revision ${previousCurrentRevision}` });
                        router.refresh();
                        loadVersions();
                      } else {
                        toast.error({ title: 'Undo failed', message: undo.error ?? 'Could not undo the restore. Try restoring manually.' });
                      }
                    }}
                  >
                    Undo
                  </Button>
                </Group>
              ),
            });
          }

          router.refresh();
          loadVersions();
        } else {
          toast.error({
            title: 'Restore failed',
            message: result.error ?? 'Could not restore to this version. Please try again.',
          });
        }
      },
    });
  };

  return {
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
  };
}
