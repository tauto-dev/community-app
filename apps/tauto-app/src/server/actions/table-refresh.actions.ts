'use server';

import { getSession } from '@/lib/auth/session';
import { getRuns } from '@/server/services/api.service';
import type { QueryParams } from '@/types/api.types';
import type { Run } from '@/types';
import type { TableRefreshData } from '@/types/table-refresh.types';

/** A data-only action: its promise represents the actual list request completion. */
export async function refreshRunsTable(namespace: string, query: QueryParams): Promise<TableRefreshData<Run>> {
  const session = await getSession();
  if (!session.isAuthenticated) throw new Error('Not authenticated');
  return getRuns(namespace, query);
}
