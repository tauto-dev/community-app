/**
 * Inbound webhook and provisioning callback server actions.
 * Secrets come back once, from create / rotate / enable; nothing stores them here.
 */

'use server';

import { tenantApi } from '@/lib/api/fetcher';
import type { ActionResult } from '@/types/api.types';
import type { Webhook, WebhookInput } from '@/types';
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

export async function createWebhook(
  namespace: string,
  body: WebhookInput
): Promise<ActionResult<{ url: string; secret: string }>> {
  return call(async () => {
    const response = await tenantApi.post<Webhook & { secret: string }>(
      TENANT_API_ENDPOINTS.webhooks(namespace),
      body,
      { json: true }
    );
    return { url: response.res?.url ?? '', secret: response.res?.secret ?? '' };
  }, 'Could not create the webhook.');
}

export async function rotateWebhookSecret(namespace: string, name: string): Promise<ActionResult<string>> {
  return call(async () => {
    const response = await tenantApi.post<{ secret: string }>(
      TENANT_API_ENDPOINTS.webhookRotate(namespace, name),
      {},
      { json: true }
    );
    return response.res?.secret ?? '';
  }, 'Could not rotate the secret.');
}

export async function deleteWebhook(namespace: string, name: string): Promise<ActionResult<null>> {
  return call(async () => {
    await tenantApi.delete(TENANT_API_ENDPOINTS.webhook(namespace, name));
    return null;
  }, 'Could not delete the webhook.');
}

export async function enableCallback(
  namespace: string,
  play: string
): Promise<ActionResult<{ url: string; host_config_key: string }>> {
  return call(async () => {
    const response = await tenantApi.post<{ url: string; host_config_key: string }>(
      TENANT_API_ENDPOINTS.playCallback(namespace, play),
      {},
      { json: true }
    );
    return { url: response.res?.url ?? '', host_config_key: response.res?.host_config_key ?? '' };
  }, 'Could not turn on the callback.');
}

export async function disableCallback(namespace: string, play: string): Promise<ActionResult<null>> {
  return call(async () => {
    await tenantApi.delete(TENANT_API_ENDPOINTS.playCallback(namespace, play));
    return null;
  }, 'Could not turn off the callback.');
}
