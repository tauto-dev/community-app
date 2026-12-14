'use client';

import React from "react";
import EntityTablePage from "@/components/ui/tables/EntityTable";
import { Container, Skeleton } from "@mantine/core";
import type { PaginationMeta } from "@/types";
import { ROUTES } from "@/config/constants";
import { FilterConfig, SortOption } from "@/components/ui/tables/EntityTable";
import { EmptyState } from "@/components/ui/feedback/EmptyState";
import TableLayout from "@/components/ui/layout/Table";
import { useNamespacePermissions } from "@/contexts/NamespacePermissionContext";
import { useRouter } from "next/navigation";
import { useRefreshedTableData } from "@/components/ui/tables/useRefreshedTableData";
import type { TableRefreshAction } from "@/types/table-refresh.types";
import type { TableEntity } from '@/types/table.types';


interface BaseProps<T extends TableEntity> {
  namespace: string;
  entityGroup: string;
  entityGroupDisplayName?: string;
  entities: T[];
  columnsName: string[];
  columnsAltNames?: string[];
  actionData: {
    remove?: any;
    run?: any;
    edit?: any;
    join?: any;
    cancel?: any;
    stop?: any;
    /** Community members table: `{ currentUsername }`. Shown only to namespace_users writers. */
    resetLink?: any;
  };
  disableCreateButton?: boolean;
  iconComponent?: React.ReactNode;
  meta?: PaginationMeta;
  filters?: FilterConfig[];
  sortOptions?: SortOption[];
  defaultSortBy?: string;
  defaultSortOrder?: 'asc' | 'desc';
  isFiltered?: boolean;
  onEmptyMessage?: string;
}

/**
 * Re-pull the table while any row is still running/pending. Off by default —
 * only entities the backend advances on its own (runs) have anything to
 * re-read. See useAutoRefreshTable for the cadence and its floor. `refreshData`
 * is required alongside `autoRefresh: true` — without it polling silently
 * no-ops, so the type forces the pairing instead of failing at runtime.
 *
 * Do NOT enable this for an entity whose *list* has an intercepting-route
 * modal: a `(.)`-intercept keeps the underlying page mounted behind the
 * modal, so two EntityPage instances would render the same list at once and
 * each arm its own timer, doubling the request rate. Invitations are the live
 * example (app/core/invitations + app/core/@modal/(.)invitations). Runs are
 * safe — their only intercept is the single-run detail modal, not the list.
 */
type AutoRefreshProps<T extends TableEntity> =
  | { autoRefresh?: false; refreshData?: TableRefreshAction<T> }
  | { autoRefresh: true; refreshData: TableRefreshAction<T> };

type Props<T extends TableEntity> = BaseProps<T> & AutoRefreshProps<T>;

export default function EntityPage<T extends TableEntity>({
  namespace,
  entityGroup,
  entityGroupDisplayName,
  entities: initialEntities,
  columnsName,
  columnsAltNames,
  actionData,
  disableCreateButton = false,
  iconComponent,
  meta: initialMeta,
  filters,
  sortOptions,
  defaultSortBy,
  defaultSortOrder,
  isFiltered = false,
  onEmptyMessage,
  autoRefresh = false,
  refreshData,
}: Props<T>) {
  const router = useRouter();
  const { has } = useNamespacePermissions();
  const { entities, meta, isLive } = useRefreshedTableData(
    initialEntities, initialMeta, refreshData, autoRefresh,
  );

  // Invitations live in the root API, which gates both create and cancel on a
  // single write check against namespace_users (or invitations) permissions —
  // unlike tenant resources, it never checks a separate delete flag. Mirrors
  // workspace-capabilities.service.ts's resolveWorkspaceCapabilities aliasing.
  const isInvitations = entityGroup === 'invitations';
  const canWriteInvitations = has('namespace_users', 'write') || has('invitations', 'write');
  // Workflow runs are covered by the workflows permission.
  const permissionGroup = entityGroup === 'workflow-runs' ? 'workflows' : entityGroup;
  const canWrite = isInvitations ? canWriteInvitations : has(permissionGroup, 'write');
  const canDelete = isInvitations ? canWriteInvitations : has(permissionGroup, 'delete');

  const filteredActionData = React.useMemo(() => {
    const result: typeof actionData = {};
    if (actionData.join) result.join = actionData.join;
    if (actionData.run && canWrite) result.run = actionData.run;
    if (actionData.cancel && canWrite) result.cancel = actionData.cancel;
    if (actionData.stop && canWrite) result.stop = actionData.stop;
    if (actionData.edit && canWrite) result.edit = actionData.edit;
    if (actionData.resetLink && has('namespace_users', 'write')) result.resetLink = actionData.resetLink;
    if (actionData.remove && canDelete) result.remove = actionData.remove;
    return result;
  }, [actionData, canWrite, canDelete, has]);

  const safeEntities = React.useMemo(() => (Array.isArray(entities) ? entities : []), [entities]);

  const isEmpty = React.useMemo(() => {
    if (isFiltered) return false;
    if (meta) return meta.total_count === 0;
    return safeEntities.length === 0;
  }, [safeEntities, meta, isFiltered]);

  const creationEndpoint = React.useMemo(
    () => ROUTES.entityCreate(namespace, entityGroup),
    [namespace, entityGroup]
  );

  const entityDisplayName = entityGroupDisplayName ?? entityGroup.slice(0, -1);
  const canCreate = !disableCreateButton && canWrite;

  return (
    <Container size="xl" className="py-4 h-full flex flex-col">
      {isEmpty ? (
        <div
          className="flex-1 flex items-center justify-center rounded-lg"
          style={{
            border: '1px dashed var(--border-strong)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <EmptyState
            title={`No ${entityGroup} yet`}
            description={
              onEmptyMessage ??
              `Get started by creating your first ${entityDisplayName}.`
            }
            action={
              canCreate
                ? {
                    label: `New ${entityDisplayName}`,
                    onClick: () => router.push(creationEndpoint),
                  }
                : undefined
            }
          />
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col">
          <EntityTablePage
            entities={meta ? safeEntities : safeEntities.slice().reverse()}
            columnsName={columnsName}
            columnsAltNames={columnsAltNames}
            actionData={filteredActionData}
            namespace={namespace}
            entityGroup={entityGroup}
            entityGroupDisplayName={entityDisplayName}
            resourceIconComponent={iconComponent}
            totalCount={meta?.total_count}
            page={meta?.page}
            pageSize={meta?.page_size}
            filters={filters}
            sortOptions={sortOptions}
            defaultSortBy={defaultSortBy}
            defaultSortOrder={defaultSortOrder}
            createHref={canCreate ? creationEndpoint : undefined}
            createLabel={entityDisplayName}
            isLive={isLive}
          />
        </div>
      )}
    </Container>
  );
}

/**
 * Skeleton for EntityPage — uses the real TableLayout so it matches the
 * actual rendered table structure. Declared here so every loading.tsx
 * imports from the same source (no duplicate skeletons).
 */
const SKELETON_ROWS = 12;

export function EntityPageSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <Container size="xl" className="py-4 h-full flex flex-col">
      {/* Toolbar shimmer */}
      <div className="flex items-center gap-2 mb-4 flex-none">
        <Skeleton height={34} radius="md" style={{ flex: 1, minWidth: 160 }} />
        <Skeleton height={34} width={148} radius="md" />
        <Skeleton height={30} width={30} radius="md" />
        <Skeleton height={34} width={110} radius="md" />
      </div>

      {/* Table — reuses the real Paper wrapper */}
      <div className="flex-1 min-h-0">
        <TableLayout useInternalScroll={false}>
          <thead className="sticky top-[var(--app-frame-top,0px)] z-10">
            <tr>
              {Array.from({ length: columns }).map((_, i) => (
                <th
                  key={i}
                  className="bg-brand-50 border-b border-brand-100"
                  style={{ padding: 'var(--space-3) var(--space-4)' }}
                >
                  <Skeleton height={10} radius="sm" width={i === 0 ? '60%' : '50%'} />
                </th>
              ))}
              <th
                className="bg-brand-50 border-b border-brand-100"
                style={{ padding: 'var(--space-3) var(--space-4)', width: 50 }}
              />
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: SKELETON_ROWS }).map((_, row) => (
              <tr key={row} className="border-b border-line">
                {Array.from({ length: columns }).map((_, col) => (
                  <td key={col} style={{ padding: 'var(--space-3) var(--space-4)' }}>
                    <Skeleton height={14} radius="sm" width={col === 0 ? '70%' : '55%'} />
                  </td>
                ))}
                <td style={{ padding: 'var(--space-3) var(--space-4)', width: 50 }}>
                  <Skeleton height={24} width={24} radius="sm" />
                </td>
              </tr>
            ))}
          </tbody>
        </TableLayout>
      </div>
    </Container>
  );
}
