/**
 * Play and workflow schedule server actions
 */

'use server';

import { tenantApi } from '@/lib/api/fetcher';
import type { ActionResult } from '@/types/api.types';
import type { ScheduleInput } from '@/types';
import { TENANT_API_ENDPOINTS } from '@/config/constants';
import type { ScheduleTarget } from '@/config/api-endpoints';
import { getSession } from '@/lib/auth/session';

async function call(request: () => Promise<unknown>, fallback: string): Promise<ActionResult<null>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };
    await request();
    return { success: true, data: null };
  } catch (error) {
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) throw error;
    return { success: false, error: error instanceof Error ? error.message : fallback };
  }
}

/** Create a schedule, or update `existingName` when given. */
export async function saveSchedule(
  namespace: string,
  target: ScheduleTarget,
  body: ScheduleInput,
  existingName?: string
): Promise<ActionResult<null>> {
  const endpoint = existingName
    ? TENANT_API_ENDPOINTS.schedule(namespace, target, existingName)
    : TENANT_API_ENDPOINTS.schedules(namespace, target);
  return call(() => tenantApi.post(endpoint, body, { json: true }), 'Could not save the schedule.');
}

export async function deleteSchedule(
  namespace: string,
  target: ScheduleTarget,
  name: string
): Promise<ActionResult<null>> {
  return call(
    () => tenantApi.delete(TENANT_API_ENDPOINTS.schedule(namespace, target, name)),
    'Could not delete the schedule.'
  );
}
