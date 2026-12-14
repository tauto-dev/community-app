/**
 * Two-factor authentication server actions (TOTP).
 *
 * All actions authenticate via rootApi which forwards the session cookie.
 * Per server-auth-actions rule: every action validates the session internally.
 */

'use server';

import { cache } from 'react';
import { revalidateTag } from '@/lib/cache/revalidate';
import { ROOT_API_ENDPOINTS } from '@/config/constants';
import { rootApi } from '@/lib/api/fetcher';
import { getSession } from '@/lib/auth/session';
import { setAuthCookies } from '@/lib/auth/cookies';
import type { FormState } from '@/types/api.types';
import type { TwoFactorStatus, TotpSetupData, TotpEnableResponse } from '@/types/two-factor.types';
import type { components } from '@/types/generated/root';

type TwoFactorDisableResult = components['schemas']['TwoFactorDisableResponse'];

type TwoFactorFormState = FormState & { backup_codes?: string[] };


// ---------------------------------------------------------------------------
// Status (per-request cached — server-cache-react rule)
// ---------------------------------------------------------------------------

export const get2faStatus = cache(async (): Promise<TwoFactorStatus | null> => {
  const session = await getSession();
  if (!session.isAuthenticated) return null;

  try {
    const res = await rootApi.get<TwoFactorStatus>(ROOT_API_ENDPOINTS.USERS_ME_2FA_STATUS);
    return res.res;
  } catch {
    return null;
  }
});


// ---------------------------------------------------------------------------
// Setup — returns QR data URL + raw secret
// ---------------------------------------------------------------------------

export async function setup2faAction(): Promise<{ data?: TotpSetupData; error?: string }> {
  const session = await getSession();
  if (!session.isAuthenticated) return { error: 'Not authenticated' };

  try {
    const res = await rootApi.post<TotpSetupData>(ROOT_API_ENDPOINTS.USERS_ME_2FA_SETUP, {});
    return { data: res.res };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Failed to start 2FA setup' };
  }
}


// ---------------------------------------------------------------------------
// Enable — confirm first TOTP code, receive backup codes
// ---------------------------------------------------------------------------

export async function enable2faAction(
  _prevState: TwoFactorFormState,
  formData: FormData,
): Promise<TwoFactorFormState> {
  const session = await getSession();
  if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };

  const code = formData.get('code');
  if (!code || typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    return { success: false, error: 'Please enter a valid 6-digit code' };
  }

  try {
    const res = await rootApi.post<TotpEnableResponse>(ROOT_API_ENDPOINTS.USERS_ME_2FA_ENABLE, { code });
    revalidateTag('2fa-status');
    return { success: true, error: null, backup_codes: res.res.backup_codes };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Invalid code' };
  }
}


// ---------------------------------------------------------------------------
// Disable — requires current TOTP or backup code
// ---------------------------------------------------------------------------

export async function disable2faAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };

  const code = formData.get('code');
  const useBackup = formData.get('use_backup') === 'true';

  if (!code || typeof code !== 'string') {
    return { success: false, error: 'Verification code is required' };
  }

  try {
    const response = await rootApi.post<TwoFactorDisableResult>(ROOT_API_ENDPOINTS.USERS_ME_2FA_DISABLE, {
      code,
      use_backup: useBackup,
    });
    // The API ended every session opened before this; keep this one on the
    // replacement token it returns.
    const { token, username, exp } = response.res ?? {};
    if (token && username && exp) await setAuthCookies(token, exp, username);
    revalidateTag('2fa-status');
    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Invalid code' };
  }
}


// ---------------------------------------------------------------------------
// Backup codes regeneration — requires current TOTP
// ---------------------------------------------------------------------------

export async function regenerateBackupCodesAction(
  _prevState: TwoFactorFormState,
  formData: FormData,
): Promise<TwoFactorFormState> {
  const session = await getSession();
  if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };

  const code = formData.get('code');
  if (!code || typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    return { success: false, error: 'Please enter a valid 6-digit code' };
  }

  try {
    const res = await rootApi.post<{ backup_codes: string[] }>(ROOT_API_ENDPOINTS.USERS_ME_2FA_BACKUP_REGEN, { code });
    return { success: true, error: null, backup_codes: res.res.backup_codes };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to regenerate backup codes' };
  }
}
