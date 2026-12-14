"use client";

import TableLayout from "@/components/ui/layout/Table";
import TableHeader from "@/components/ui/tables/Header";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { SearchEmptyState } from "@/components/features/entity/SearchEmptyState";
import { useMemo } from "react";
import { useEntityTableController } from "./useEntityTableController";
import { EntityTableToolbar } from "./EntityTableToolbar";
import { EntityTablePagination } from "./EntityTablePagination";
import { ColumnPicker } from "./ColumnPicker";
import { useTableColumns } from "@/contexts/TableColumnsContext";
import type { TableEntity } from '@/types/table.types';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
}

export interface SortOption {
  label: string;
  value: string;
}


interface EntityTablePageProps<T extends TableEntity> {
  entities: T[];
  columnsName: string[];
  columnsAltNames?: string[];
  keys?: string[];
  actionData: { remove?: any; run?: any; edit?: any; join?: any; cancel?: any; stop?: any; resetLink?: any };
  namespace: string;
  entityGroup: string;
  entityGroupDisplayName?: string;
  resourceIconComponent?: React.ReactNode;
  totalCount?: number;
  page?: number;
  pageSize?: number;
  filters?: FilterConfig[];
  sortOptions?: SortOption[];
  defaultSortBy?: string;
  defaultSortOrder?: 'asc' | 'desc';
  createHref?: string;
  createLabel?: string;
  /** True only while the table is actually polling — see useAutoRefreshTable. */
  isLive?: boolean;
}

/**
 * Which column indices to display, given the saved selection.
 *
 * Intersecting with the live column list is what keeps a stale preference
 * harmless after a page's columns change — a saved name that no longer exists
 * is dropped, and a selection matching nothing at all falls back to showing
 * everything. That fallback keys off "matched nothing", not "matched one":
 * a user who hid every column but the identifier gets exactly that.
 *
 * Index 0 is the row identifier and carries the entity link, so it is always
 * displayed whether or not it was saved.
 */
function resolveVisibleColumns(columns: string[], saved?: string[]): number[] {
  const all = columns.map((_, index) => index);
  if (!saved || saved.length === 0) return all;

  const wanted = new Set(saved);
  const matched = all.filter((index) => wanted.has(columns[index] ?? ""));
  if (matched.length === 0) return all;

  return matched[0] === 0 ? matched : [0, ...matched];
}

export default function EntityTablePage<T extends TableEntity>({
  entities,
  columnsName,
  columnsAltNames,
  keys,
  actionData,
  namespace,
  entityGroup,
  entityGroupDisplayName,
  resourceIconComponent,
  totalCount,
  page = 1,
  pageSize = 10,
  filters,
  sortOptions,
  defaultSortBy = 'createdAt',
  defaultSortOrder = 'desc',
  createHref,
  createLabel,
  isLive = false,
}: EntityTablePageProps<T>) {
  const { getColumns, setColumns } = useTableColumns();
  const savedColumns = getColumns(entityGroup);

  const visibleIndexes = useMemo(
    () => resolveVisibleColumns(columnsName, savedColumns),
    [columnsName, savedColumns]
  );

  // Filtered by index so names, labels and data keys stay aligned — the
  // controller derives its cell keys from the names it is given.
  const visibleColumnsName = useMemo(
    () => visibleIndexes.map((i) => columnsName[i] ?? ""),
    [visibleIndexes, columnsName]
  );
  const visibleColumnsAltNames = useMemo(
    () => (columnsAltNames ? visibleIndexes.map((i) => columnsAltNames[i] ?? "") : undefined),
    [visibleIndexes, columnsAltNames]
  );
  const visibleKeys = useMemo(
    () => (keys ? visibleIndexes.map((i) => keys[i] ?? "") : undefined),
    [visibleIndexes, keys]
  );

  const {
    safeEntities,
    searchParams,
    searchTerm,
    setSearchTerm,
    debouncedSearchTerm,
    isSelectable,
    isBulkDeleting,
    allSelected,
    someSelected,
    visibleSelectedCount,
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
  } = useEntityTableController({
    entities,
    columnsName: visibleColumnsName,
    keys: visibleKeys,
    actionData,
    namespace,
    entityGroup,
    totalCount,
    pageSize,
    defaultSortBy,
    defaultSortOrder,
  });

  return (
    <div className="flex flex-col h-full">
      <EntityTableToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filters={filters}
        searchParams={searchParams}
        onFilterChange={handleFilterChange}
        sortOptions={sortOptions}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        onToggleSortOrder={toggleSortOrder}
        someSelected={someSelected}
        selectedCount={visibleSelectedCount}
        isBulkDeleting={isBulkDeleting}
        onBulkDelete={handleBulkDelete}
        createHref={createHref}
        createLabel={createLabel}
        isLive={isLive}
        columnPicker={
          columnsName.length > 1 ? (
            <ColumnPicker
              columns={columnsName}
              columnsAltNames={columnsAltNames}
              visibleIndexes={visibleIndexes}
              onChange={(indexes) => setColumns(entityGroup, indexes.map((i) => columnsName[i] ?? ""))}
              onReset={() => setColumns(entityGroup, columnsName)}
            />
          ) : undefined
        }
      />
      <div className="flex-1 min-h-0">
        <LazyMotion features={domAnimation} strict>
        <AnimatePresence mode="wait">
          {safeEntities.length === 0 && debouncedSearchTerm.trim().length > 0 ? (
            <m.div
              key="empty-search"
              className="h-full flex items-center justify-center p-4"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              <SearchEmptyState
                searchTerm={debouncedSearchTerm}
                resourceName={entityGroupDisplayName || entityGroup}
                icon={resourceIconComponent}
              />
            </m.div>
          ) : (
            <m.div
              key="table"
              className="h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
            >
              <TableLayout>
                  <TableHeader
                    columns={[...visibleColumnsName, ""]}
                    columnsAltNames={visibleColumnsAltNames}
                    selectable={isSelectable}
                    allSelected={allSelected}
                    someSelected={someSelected}
                    onToggleAll={handleToggleAll}
                  >
                    {rows}
                  </TableHeader>
              </TableLayout>
            </m.div>
          )}
        </AnimatePresence>
        </LazyMotion>
      </div>
      {totalCount !== undefined && (
        <EntityTablePagination
          page={page}
          pageSize={pageSize}
          totalCount={totalCount}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}
    </div>
  );
}
