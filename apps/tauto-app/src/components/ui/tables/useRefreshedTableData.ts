'use client';

import { useCallback, useState } from 'react';
import type { PaginationMeta } from '@/types';
import type { TableRefreshAction, TableRefreshData } from '@/types/table-refresh.types';
import { hasActiveTableRows, useAutoRefreshTable } from './useAutoRefreshTable';

export function useRefreshedTableData<T extends { status?: string }>(
  entities: T[],
  meta: PaginationMeta | undefined,
  refreshData: TableRefreshAction<T> | undefined,
  enabled: boolean,
) {
  const [latest, setLatest] = useState<{
    source: T[];
    action: typeof refreshData;
    data: TableRefreshData<T>;
  }>();
  // RSC navigation/mutations replace the source/action. Never display an old
  // poll's rows while the new scope is waiting for its first request.
  const data = latest?.source === entities && latest.action === refreshData
    ? latest.data : { items: entities, meta };
  const refresh = useCallback(async (signal: AbortSignal) => {
    if (!refreshData) return false;
    const next = await refreshData();
    if (signal.aborted) return false;
    setLatest({ source: entities, action: refreshData, data: next });
    return hasActiveTableRows(next.items.map((entity) => entity.status));
  }, [entities, refreshData]);
  const { isLive } = useAutoRefreshTable({
    enabled: enabled && !!refreshData,
    statuses: data.items.map((entity) => entity.status),
    refresh,
    scopeKey: entities,
  });
  return { entities: data.items, meta: data.meta, isLive };
}
