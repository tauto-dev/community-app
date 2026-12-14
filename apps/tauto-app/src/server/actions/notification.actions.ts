/**
 * Notification target server actions
 */

'use server';

import { tenantApi } from '@/lib/api/fetcher';
import type { ActionResult } from '@/types/api.types';
import type { NotificationInput } from '@/types';
import { TENANT_API_ENDPOINTS } from '@/config/constants';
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

/** Create a target, or update `existingName` (omitted url/secret keep the saved ones). */
export async function saveNotification(
  namespace: string,
  body: NotificationInput,
  existingName?: string
): Promise<ActionResult<null>> {
  const endpoint = existingName
    ? TENANT_API_ENDPOINTS.notification(namespace, existingName)
    : TENANT_API_ENDPOINTS.notifications(namespace);
  return call(() => tenantApi.post(endpoint, body, { json: true }), 'Could not save the notification.');
}

export async function deleteNotification(namespace: string, name: string): Promise<ActionResult<null>> {
  return call(
    () => tenantApi.delete(TENANT_API_ENDPOINTS.notification(namespace, name)),
    'Could not delete the notification.'
  );
}

/** Send a sample "failed run" event; the error explains what the receiver said. */
export async function testNotification(namespace: string, name: string): Promise<ActionResult<null>> {
  return call(
    () => tenantApi.post(TENANT_API_ENDPOINTS.notificationTest(namespace, name), undefined),
    'Could not send the test notification.'
  );
}
