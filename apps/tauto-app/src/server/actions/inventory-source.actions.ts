/**
 * Inventory source server actions
 */

'use server';

import { revalidateTag } from '@/lib/cache/revalidate';
import { tenantApi } from '@/lib/api/fetcher';
import type { ActionResult } from '@/types/api.types';
import type { InventorySourceInput } from '@/types';
import { TENANT_API_ENDPOINTS } from '@/config/constants';
import { getSession } from '@/lib/auth/session';

async function call<T>(request: () => Promise<T>, fallback: string): Promise<ActionResult<T>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };
    return { success: true, data: await request() };
  } catch (error) {
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) throw error;
    return { success: false, error: error instanceof Error ? error.message : fallback };
  }
}

/** Create or replace the inventory's source. */
export async function saveInventorySource(
  namespace: string,
  inventory: string,
  body: InventorySourceInput
): Promise<ActionResult<null>> {
  return call(async () => {
    await tenantApi.post(TENANT_API_ENDPOINTS.inventorySource(namespace, inventory), body, {
      json: true,
    });
    return null;
  }, 'Could not save the inventory source.');
}

export async function deleteInventorySource(
  namespace: string,
  inventory: string
): Promise<ActionResult<null>> {
  return call(async () => {
    await tenantApi.delete(TENANT_API_ENDPOINTS.inventorySource(namespace, inventory));
    return null;
  }, 'Could not delete the inventory source.');
}

/** Start a sync now; resolves to the sync run's name. */
export async function syncInventorySource(
  namespace: string,
  inventory: string
): Promise<ActionResult<string>> {
  const result = await call(async () => {
    const response = await tenantApi.post<{ run_name: string }>(
      TENANT_API_ENDPOINTS.inventorySourceSync(namespace, inventory),
      {},
      { json: true }
    );
    return response.res?.run_name ?? '';
  }, 'Could not start the sync.');
  if (result.success) revalidateTag('runs');
  return result;
}
