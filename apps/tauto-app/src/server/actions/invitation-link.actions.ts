/**
 * Public invite and reset-link actions (community edition).
 * Unauthenticated: like the login actions they call the API directly, so no
 * session is read and a 401 never redirects. The token travels only in the
 * POST body and is never logged.
 */

'use server';

import { apiHeaders } from '@/lib/api/fetcher-http';
import { config } from '@/config/app.config';
import { ROOT_API_ENDPOINTS } from '@/config/api-endpoints';
import { createServerLogger } from '@/lib/logger/server';

const logger = createServerLogger('invitation-link.actions');

const TRY_AGAIN = 'Something went wrong. Please try again in a moment.';

export type InvitationPreview =
  | { status: 'valid'; invited_name: string; expires_at: string }
  | { status: 'invalid' }
  | { status: 'error'; error: string };

export async function previewInvitationAction(token: string): Promise<InvitationPreview> {
  try {
    const response = await fetch(`${config.api.rootURL}${ROOT_API_ENDPOINTS.INVITATIONS_PREVIEW}`, {
      method: 'POST',
      headers: await apiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ token }),
      cache: 'no-store',
    });
    if (response.status === 404) return { status: 'invalid' };
    const res = await response.json().catch(() => null);
    if (!response.ok || typeof res?.invited_name !== 'string') {
      logger.warn({ status: response.status }, 'invitation preview failed');
      return { status: 'error', error: TRY_AGAIN };
    }
    return { status: 'valid', invited_name: res.invited_name, expires_at: String(res.expires_at) };
  } catch (err) {
    logger.error({ err: err instanceof Error ? err.message : 'unknown' }, 'invitation preview error');
    return { status: 'error', error: TRY_AGAIN };
  }
}

export type ResetPasswordResult =
  | { success: true }
  | { success: false; invalid: true }
  | { success: false; error: string };

export async function resetPasswordAction({
  token,
  new_password,
}: {
  token: string;
  new_password: string;
}): Promise<ResetPasswordResult> {
  try {
    const response = await fetch(`${config.api.rootURL}${ROOT_API_ENDPOINTS.AUTH.PASSWORD_RESET}`, {
      method: 'POST',
      headers: await apiHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }),
      body: new URLSearchParams({ token, new_password }),
      cache: 'no-store',
    });
    if (!response.ok) {
      const res = await response.json().catch(() => ({}));
      const detail = res.error;
      if (response.status === 400 && detail === 'reset_link_invalid') return { success: false, invalid: true };
      if (response.status === 400 && typeof detail === 'string') return { success: false, error: detail };
      logger.warn({ status: response.status }, 'password reset failed');
      return { success: false, error: TRY_AGAIN };
    }
    return { success: true };
  } catch (err) {
    logger.error({ err: err instanceof Error ? err.message : 'unknown' }, 'password reset error');
    return { success: false, error: TRY_AGAIN };
  }
}
