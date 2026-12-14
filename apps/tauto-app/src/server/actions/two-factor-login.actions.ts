/**
 * The 2FA step of signing in: exchange a partial token plus a TOTP code for
 * the full JWT.
 *
 * Credential-establishing, like the login actions: there is no session yet,
 * so there is nothing to check with getSession(). The partial token is the
 * credential, and the Root API validates it (see doctor.config.json).
 */

'use server';

import { expiredCookie } from '@/lib/auth/expired-cookie';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { config } from '@/config/app.config';
import { ROOT_API_ENDPOINTS } from '@/config/constants';
import { rootApi } from '@/lib/api/fetcher';
import { setAuthCookies } from '@/lib/auth/cookies';
import type { FormState } from '@/types/api.types';

// ---------------------------------------------------------------------------
// Verify during login — exchanges partial token for full JWT
// ---------------------------------------------------------------------------

export async function verify2faAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const partialToken = formData.get('partial_token');
  const code = formData.get('code');
  const useBackup = formData.get('use_backup') === 'true';
  const emailField = formData.get('email');
  const email = typeof emailField === 'string' && emailField ? emailField : undefined;

  if (!partialToken || typeof partialToken !== 'string') {
    return { success: false, error: 'Session expired, please log in again' };
  }
  if (!code || typeof code !== 'string') {
    return { success: false, error: 'Verification code is required' };
  }

  try {
    const res = await rootApi.post<{ jwt: string; exp: number; username: string }>(
      ROOT_API_ENDPOINTS.AUTH.TWO_FACTOR_VERIFY,
      { code, use_backup: useBackup },
      { headers: { Authorization: `Bearer ${partialToken}` }, skipAuth: true },
    );
    await setAuthCookies(res.res.jwt, res.res.exp, res.res.username, email);
    // An OAuth sign-in parked its challenge in this cookie; it is spent now.
    (await cookies()).set(config.auth.cookieNames.oauth2fa, '', expiredCookie());
    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Invalid verification code' };
  }
}

// Re-export after login — called from LoginForm after successful verify
export async function redirectAfterLogin(redirectTo?: string) {
  redirect(redirectTo || '/core');
}
