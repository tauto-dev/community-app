"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { useDebouncedCallback, useDebouncedValue } from "@mantine/hooks";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { Text, Skeleton } from "@mantine/core";
import { ROUTES } from "@/config/constants";
import { copyLinkAction, resetLinkAction, type ResetLinkConfig } from "./rowLinkActions";
import { bulkDeleteEntities } from "@/server/actions/entity.actions";
import { MultipleEntitiesTableRows, ActionConfig } from "@/components/ui/tables/Entity";
import ArrayCell from "@/components/ui/cells/Array";
import DefaultCell from "@/components/ui/cells/Default";
import MaskedCell from "@/components/ui/cells/Masked";
import NameCell from "@/components/ui/cells/Name";
import UserNameCell from "@/components/ui/cells/UserNameCell";
import RedirectCell from "@/components/ui/cells/Redirect";
import { RunnedByCell } from "@/components/ui/cells/RunCells";
import { WorkflowRunsCell } from "@/components/ui/cells/WorkflowStatusCells";
import UrlCell from "@/components/ui/cells/UrlCell";
import PermissionsCell from "@/components/ui/cells/Permissions";
import { ShortUpdatedAtCell, UpdatedByCell } from "@/components/ui/cells/Updated";
import { ShortCreatedAtCell, CreatedByCell } from "@/components/ui/cells/Created";
import StatusCell from "@/components/ui/cells/Status";
import BooleanCell from "@/components/ui/cells/Boolean";
import InvitationStatusCell from "@/components/ui/cells/InvitationStatusCell";
import ExpiresAtCell from "@/components/ui/cells/ExpiresAt";
import DurationCell from "@/components/ui/cells/Duration";
import ExecutionTargetCell from "@/components/ui/cells/ExecutionTarget";
import NetworkTypeCell from "@/components/ui/cells/NetworkType";
import HostOsCell from "@/components/ui/cells/HostOs";
import IpAddressCell from "@/components/ui/cells/IpAddress";
import type { TableEntity } from '@/types/table.types';

const YamlCodeCell = dynamic(() => import("@/components/ui/cells/YamlCode"), {
  ssr: false,
  loading: () => <Skeleton height={24} />,
});


interface UseEntityTableControllerOptions<T extends TableEntity> {
  entities: T[];
  columnsName: string[];
  keys?: string[];
  actionData: { remove?: any; run?: any; edit?: any; join?: any; cancel?: any; stop?: any; resetLink?: ResetLinkConfig };
  namespace: string;
  entityGroup: string;
  totalCount?: number;
  pageSize: number;
  defaultSortBy: string;
  defaultSortOrder: 'asc' | 'desc';
}

/** URL-driven search/filter/sort/pagination + row-selection state for EntityTablePage. */
export function useEntityTableController<T extends TableEntity>({
  entities,
  columnsName,
  keys,
  actionData,
  namespace,
  entityGroup,
  totalCount,
  pageSize,
  defaultSortBy,
  defaultSortOrder,
}: UseEntityTableControllerOptions<T>) {
  const safeEntities = useMemo(() => (Array.isArray(entities) ? entities : []), [entities]);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTermState] = useState(() => searchParams.get('search') || "");
  const [debouncedSearchTerm] = useDebouncedValue(searchTerm, 300);

  const navigateSearch = useDebouncedCallback((value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set('search', value);
    } else {
      params.delete('search');
    }
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  }, 300);

  const setSearchTerm = useCallback((value: string) => {
    setSearchTermState(value);
    navigateSearch(value);
  }, [navigateSearch]);

  const isSelectable = Boolean(actionData?.remove);
  // Active workflow runs can't be deleted (the API refuses): no checkbox on them.
  const canSelect = useCallback(
    (item: TableEntity) => !(entityGroup === "workflow-runs" && item.disableDelete),
    [entityGroup]
  );
  const [selectedIds, setSelectedIds] = useState<Set<string | number>>(new Set());
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  const selectableEntities = safeEntities.filter(canSelect);
  const allSelected = selectableEntities.length > 0 && selectableEntities.every((e) => selectedIds.has(e.id));
  const someSelected = safeEntities.some((e) => selectedIds.has(e.id));

  /**
   * Selection restricted to what is actually on screen. `selectedIds` outlives
   * the rows it refers to — and a row can now leave the page without the user
   * touching anything, since auto-refresh reshuffles and drops rows on its own —
   * so a stale id would inflate the "Delete (N)" button past the number of
   * ticked checkboxes. This is also exactly the set handleBulkDelete acts on, so
   * the count now promises what the confirm dialog will really delete.
   */
  const visibleSelectedCount = safeEntities.filter((e) => selectedIds.has(e.id)).length;

  const handleToggleRow = useCallback((id: string | number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleToggleAll = useCallback(() => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(selectableEntities.map((e) => e.id)));
    }
  }, [allSelected, selectableEntities]);

  const handleBulkDelete = useCallback(() => {
    const selectedEntities = safeEntities.filter((e) => selectedIds.has(e.id));
    const names = selectedEntities.map((e) => e.name ?? String(e.id));
    const displayNames = selectedEntities.map((e) => e.invited_name ?? e.name ?? String(e.id));
    const preview = displayNames.slice(0, 5);
    const overflow = displayNames.length - preview.length;
    const nameList = overflow > 0
      ? [...preview, `…and ${overflow} more`].join(', ')
      : preview.join(', ');
    const hasAcceptedInvitation = entityGroup === 'invitations' && selectedEntities.some((e) => e.used);

    modals.openConfirmModal({
      title: `Delete ${names.length} item${names.length > 1 ? 's' : ''}?`,
      children: (
        <Text size="sm" c="dimmed">
          This will permanently delete: <strong>{nameList}</strong>. This action cannot be undone.
          {hasAcceptedInvitation && ' Accepted invitations in this selection will only have their record removed — members keep their access.'}
        </Text>
      ),
      labels: { confirm: `Delete ${names.length} item${names.length > 1 ? 's' : ''}`, cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        setIsBulkDeleting(true);
        let result: Awaited<ReturnType<typeof bulkDeleteEntities>>;
        try {
          result = await bulkDeleteEntities(entityGroup, namespace, names);
        } finally {
          setIsBulkDeleting(false);
        }
        setSelectedIds(new Set());

        const errorEntries = Object.entries(result.errors ?? {});
        const deletedCount = result.deleted?.length ?? 0;

        if (deletedCount > 0 && errorEntries.length === 0) {
          notifications.show({
            color: 'green',
            title: 'Deleted',
            message: `${deletedCount} item${deletedCount > 1 ? 's' : ''} deleted successfully.`,
          });
        } else if (deletedCount > 0 && errorEntries.length > 0) {
          notifications.show({
            color: 'orange',
            title: 'Partial success',
            message: `Failed to delete: ${errorEntries.map(([n]) => n).join(', ')}.`,
          });
        } else {
          notifications.show({
            color: 'red',
            title: 'Delete failed',
            message: result.error ?? 'Could not delete the selected items.',
          });
        }
        router.refresh();
      },
    });
  }, [safeEntities, selectedIds, entityGroup, namespace, router]);

  const columnKeys = keys ?? columnsName.map((name) => name.replace(/\s+/g, ""));

  const sortBy = searchParams.get('sort_by') || defaultSortBy;
  const sortOrder = searchParams.get('order') || defaultSortOrder;

  const handleFilterChange = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleSortChange = (value: string | null) => {
    if (!value) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort_by', value);
    router.replace(`${pathname}?${params.toString()}`);
  };

  const toggleSortOrder = () => {
    const currentOrder = searchParams.get('order') === 'asc' ? 'desc' : 'asc';
    const params = new URLSearchParams(searchParams.toString());
    params.set('order', currentOrder);
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handlePageSizeChange = (value: string | null) => {
    if (!value) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set('page_size', value);
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  };

  const totalPages = totalCount ? Math.ceil(totalCount / pageSize) : 1;

  const buildEntityActions = useCallback(
    (item: TableEntity): ActionConfig[] => {
      if (item.disableActions) return [];

      const actions: ActionConfig[] = [];

      if (actionData?.edit && item.name) {
        actions.push({ type: "edit", entityName: item.name, namespace, entityGroup });
      }

      if (actionData?.run && item.name) {
        actions.push({
          type: "run",
          entityName: item.name,
          play_name: entityGroup === "runs" ? (item.play ?? undefined) : undefined,
          namespace,
          entityGroup,
          ...(entityGroup === "plays" && {
            survey: item.survey,
            lockedLaunchOptions: item.locked_launch_options,
          }),
        });
      }

      if (actionData?.join && item.namespace_name && item.token) {
        actions.push({ type: "join", namespace: item.namespace_name, entityGroup, token: item.token });
      }

      if (actionData?.cancel && (item.status === "running" || item.status === "pending") && item.name && item.play && item.namespace_name) {
        actions.push({
          type: "cancel",
          namespace: item.namespace_name,
          entityGroup,
          run_name: item.name,
          play_name: item.play,
        });
      }

      if (actionData?.stop && (item.status === "running" || item.status === "pending") && item.name) {
        actions.push({ type: "stop", namespace, entityGroup, run_name: item.name });
      }

      if (entityGroup === 'invitations') {
        const copy = copyLinkAction(item);
        if (copy) actions.push(copy);
      }

      if (actionData?.resetLink) {
        const reset = resetLinkAction(item, actionData.resetLink);
        if (reset) actions.push(reset);
      }

      if (actionData?.remove && !item.disableDelete && (item.name || (entityGroup === 'invitations' && item.id))) {
        actions.push({
          type: "remove",
          entityName: item.name ?? String(item.id),
          token: item.token,
          namespace,
          entityGroup,
          ...(entityGroup === 'invitations' ? { invitationAccepted: Boolean(item.used) } : {}),
        });
      }

      return actions;
    },
    [actionData, namespace, entityGroup]
  );

  const cellsComponents = useMemo(
    () => ({
      default: DefaultCell,
      credential: RedirectCell,
      url: UrlCell,
      status: StatusCell,
      environment: YamlCodeCell,
      endpoints: PermissionsCell,
      hosts: ArrayCell,
      inventory: RedirectCell,
      key: MaskedCell,
      name: entityGroup === "users" ? UserNameCell : NameCell,
      password: MaskedCell,
      play: RedirectCell,
      project: RedirectCell,
      ...(entityGroup === "runs" ? { runnedBy: RunnedByCell } : {}),
      ...(entityGroup === "workflows" ? { total_runs: WorkflowRunsCell } : {}),
      roles: ArrayCell,
      root_password: MaskedCell,
      createdAt: ShortCreatedAtCell,
      createdBy: CreatedByCell,
      updatedAt: ShortUpdatedAtCell,
      updatedBy: UpdatedByCell,
      // Invitations' "used" boolean reads as accepted/pending status, not a
      // generic true/false flag — no other entity currently has a "used" column.
      used: entityGroup === "invitations" ? InvitationStatusCell : BooleanCell,
      runnedAt: ShortUpdatedAtCell,
      expires_at: ExpiresAtCell,
      duration_seconds: DurationCell,
      execution_target: ExecutionTargetCell,
      type: NetworkTypeCell,
      OS: HostOsCell,
      ip: IpAddressCell,
      hostname: IpAddressCell,
    }),
    [entityGroup]
  );

  const subElementsEndpoints = useMemo(
    () => ({
      credential: ROUTES.entityGet(namespace, "credentials", ""),
      hosts: ROUTES.entityGet(namespace, "hosts", ""),
      inventory: ROUTES.entityGet(namespace, "inventories", ""),
      play: ROUTES.entityGet(namespace, "plays", ""),
      workflow: ROUTES.entityGet(namespace, "workflows", ""),
      project: ROUTES.entityGet(namespace, "projects", ""),
      roles: ROUTES.entityGet(namespace, "roles", ""),
    }),
    [namespace]
  );

  const rows = useMemo(
    () =>
      safeEntities.map((item, index) => (
        <MultipleEntitiesTableRows
          key={item.id}
          keys={columnKeys}
          entity={item}
          cellsComponents={cellsComponents}
          subElementsEndpoints={subElementsEndpoints}
          actions={buildEntityActions(item)}
          rowIndex={index}
          selectable={isSelectable}
          selectDisabledReason={
            canSelect(item) ? undefined : "Still running: cancel it or wait for it to finish before deleting"
          }
          selected={selectedIds.has(item.id)}
          onToggle={handleToggleRow}
        />
      )),
    [safeEntities, columnKeys, cellsComponents, subElementsEndpoints, buildEntityActions, isSelectable, selectedIds, handleToggleRow, canSelect]
  );

  return {
    safeEntities,
    searchParams,
    searchTerm,
    setSearchTerm,
    debouncedSearchTerm,
    isSelectable,
    selectedIds,
    isBulkDeleting,
    allSelected,
    someSelected,
    visibleSelectedCount,
    handleToggleRow,
    handleToggleAll,
    handleBulkDelete,
    sortBy,
    sortOrder,
    handleFilterChange,
    handleSortChange,
    toggleSortOrder,
    handlePageChange,
    handlePageSizeChange,
    totalPages,
    rows,
  };
}
