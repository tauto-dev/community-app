/**
 * Emailed-code server actions: sign-in codes (OTP login) and the code that
 * confirms a new account's email. Both end like a password login.
 */

'use server';

import { apiHeaders } from '@/lib/api/fetcher-http';
import { redirect } from 'next/navigation';
import { revalidateTag } from '@/lib/cache/revalidate';
import { setAuthCookies, forwardBackendSessionCookie } from '@/lib/auth/cookies';
import { config } from '@/config/app.config';
import { ROOT_API_ENDPOINTS } from '@/config/constants';
import { sanitizePostLoginRedirect } from '@/lib/auth/redirect';
import { getJwtLifetimeMs } from '@/lib/api/root-config';
import { otpEmailSchema, otpVerifySchema } from '@/lib/validation/schemas';
import type { FormState } from '@/types/api.types';
import type { TwoFactorChallengeData } from './auth.actions';


type CodeEndpoint = typeof ROOT_API_ENDPOINTS.AUTH[
  'OTP_SEND' | 'OTP_VERIFY' | 'REGISTER_VERIFY' | 'REGISTER_RESEND'
];

function invalid(issues: { path: PropertyKey[]; message: string }[], fallback: string): FormState<never> {
  return {
    success: false,
    error: issues[0]?.message ?? fallback,
    fieldErrors: Object.fromEntries(issues.map((i) => [i.path.join('.'), i.message])),
  };
}

async function postForm(endpoint: CodeEndpoint, body: Record<string, string>) {
  return fetch(`${config.api.rootURL}${endpoint}`, {
    method: 'POST',
    headers: await apiHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }),
    body: new URLSearchParams(body),
  });
}

async function sendCode(endpoint: CodeEndpoint, formData: FormData): Promise<FormState<{ email: string }>> {
  try {
    const validation = otpEmailSchema.safeParse({ email: formData.get('email')?.toString() ?? '' });
    if (!validation.success) return invalid(validation.error.issues, 'Invalid email address');

    const { email } = validation.data;
    const response = await postForm(endpoint, { email });
    if (!response.ok) {
      const res = await response.json();
      return { success: false, error: res.detail ?? res.error ?? 'Failed to send code. Please try again.' };
    }
    return { success: true, error: null, data: { email } };
  } catch {
    return { success: false, error: 'Something went wrong. Please try again.' };
  }
}

/** Check the code; then the TOTP step when 2FA applies, else cookies and redirect. */
async function verifyCode(
  endpoint: CodeEndpoint,
  formData: FormData,
): Promise<FormState<TwoFactorChallengeData>> {
  try {
    const validation = otpVerifySchema.safeParse({
      email: formData.get('email')?.toString() ?? '',
      code: formData.get('code')?.toString() ?? '',
    });
    if (!validation.success) return invalid(validation.error.issues, 'Invalid input');

    const { email, code } = validation.data;
    const callbackUrl = formData.get('callbackUrl')?.toString();
    const response = await postForm(endpoint, { email, code });

    if (!response.ok) {
      const res = await response.json();
      return { success: false, error: res.detail ?? res.error ?? 'Invalid or expired code.' };
    }

    const res = await response.json();

    // 2FA challenge: no session yet, the login form shows the TOTP step (as for a password).
    if (res.requires_2fa || res.requires_2fa_setup) {
      return {
        success: true,
        error: null,
        data: {
          requires_2fa: res.requires_2fa ?? false,
          requires_2fa_setup: res.requires_2fa_setup ?? false,
          partial_token: res.partial_token,
          username: res.username,
          callbackUrl,
        },
      };
    }

    const exp: number = res.exp ?? Date.now() + (await getJwtLifetimeMs());

    await forwardBackendSessionCookie(response.headers.get('set-cookie'));
    await setAuthCookies(res.data, exp, res.username, email);

    revalidateTag('sso-status');
    revalidateTag('namespaces');
    revalidateTag('invitations');

    redirect(sanitizePostLoginRedirect(callbackUrl));
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) throw err;
    return { success: false, error: 'Something went wrong during sign-in. Please try again.' };
  }
}


/** Email-code sign-in, step 1: request a code for the given email. */
export async function sendOtpAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState<{ email: string }>> {
  return sendCode(ROOT_API_ENDPOINTS.AUTH.OTP_SEND, formData);
}

/** Email-code sign-in, step 2: check the code and sign in. */
export async function verifyOtpLoginAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState<TwoFactorChallengeData>> {
  return verifyCode(ROOT_API_ENDPOINTS.AUTH.OTP_VERIFY, formData);
}

/** New account: confirm the email with the code sent at register, then sign in. */
export async function verifyEmailAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState<TwoFactorChallengeData>> {
  return verifyCode(ROOT_API_ENDPOINTS.AUTH.REGISTER_VERIFY, formData);
}

/** New account: email a fresh confirmation code. */
export async function resendVerifyEmailAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState<{ email: string }>> {
  return sendCode(ROOT_API_ENDPOINTS.AUTH.REGISTER_RESEND, formData);
}
