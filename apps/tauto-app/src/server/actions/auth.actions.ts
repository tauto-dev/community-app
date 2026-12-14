/**
 * Authentication server actions
 * Handle login, register, and logout
 */

'use server';

import { apiHeaders } from '@/lib/api/fetcher-http';
import { redirect } from 'next/navigation';
import { revalidateTag } from '@/lib/cache/revalidate';
import { cookies } from 'next/headers';
import { setAuthCookies, clearAuthCookies, forwardBackendSessionCookie } from '@/lib/auth/cookies';
import { decryptToken } from '@/lib/auth/token-crypto';
import { config } from '@/config/app.config';
import { LEGAL_TERMS_VERSION, ROUTES, ROOT_API_ENDPOINTS } from '@/config/constants';
import {
  EMAIL_NOT_VERIFIED,
  type EmailVerificationRequired,
  type SignedIn,
} from '@/types/email-verification.types';
import { sanitizePostLoginRedirect } from '@/lib/auth/redirect';
import type { FormState } from '@/types/api.types';
import { loginSchema, registerSchema } from '@/lib/validation/schemas';
import { validateFormData } from '@/lib/validation/schemas/resolver';
import { getJwtLifetimeMs } from '@/lib/api/root-config';
import {
  identifyResponse,
  loginResponse,
  registerResponse,
  UNEXPECTED_ANSWER,
} from '@/lib/validation/schemas/auth-responses';
import { createServerLogger } from '@/lib/logger/server';

const logger = createServerLogger('auth.actions');


export interface IdentifyResult {
  exists: boolean;
  has_password: boolean;
  has_otp: boolean;
  has_oauth: boolean;
}

export interface TwoFactorChallengeData {
  requires_2fa: boolean;
  requires_2fa_setup: boolean;
  partial_token: string;
  username: string;
  callbackUrl?: string;
}

type PartialToken = Extract<ReturnType<typeof loginResponse.parse>, { partial_token: string }>;
type SessionToken = Extract<ReturnType<typeof loginResponse.parse>, { data: string }>;

function twoFactorChallenge(res: PartialToken, callbackUrl?: string): TwoFactorChallengeData {
  return {
    requires_2fa: res.requires_2fa ?? false,
    requires_2fa_setup: res.requires_2fa_setup ?? false,
    partial_token: res.partial_token,
    username: res.username,
    callbackUrl,
  };
}

/** Store the session from a token answer (login or community register). */
async function startSession(res: SessionToken, response: Response, email: string): Promise<void> {
  // Prefer the API's expiry so front and back stay in sync; else compute one locally.
  const exp: number = res.exp ?? Date.now() + (await getJwtLifetimeMs());

  // Root API also establishes a server-side session (Redis). Forward it to the browser.
  await forwardBackendSessionCookie(response.headers.get('set-cookie'));
  await setAuthCookies(res.data, exp, res.username, email);

  // New token: fresh SSO status, and namespaces/invitations of the new user.
  revalidateTag('sso-status');
  revalidateTag('namespaces');
  revalidateTag('invitations');
}

/**
 * Identify available authentication methods for a given email.
 * Used by the email-first auth flow to decide which step to show next.
 */
export async function identifyEmailAction(email: string): Promise<IdentifyResult> {
  try {
    const response = await fetch(`${config.api.rootURL}${ROOT_API_ENDPOINTS.AUTH.IDENTIFY}`, {
      method: 'POST',
      headers: await apiHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }),
      body: new URLSearchParams({ email }),
      cache: 'no-store',
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '<no-body>');
      logger.warn({ status: response.status, statusText: response.statusText, body: text }, 'non-ok response from auth identify');
      return { exists: false, has_password: false, has_otp: false, has_oauth: false };
    }

    const parsed = identifyResponse.safeParse(await response.json().catch(() => null));
    if (!parsed.success) {
      logger.warn({ issues: parsed.error.issues }, 'unexpected auth identify response');
      return { exists: false, has_password: false, has_otp: false, has_oauth: false };
    }
    return parsed.data;
  } catch (err) {
    logger.error({ err }, 'auth identify fetch error');
    return { exists: false, has_password: false, has_otp: false, has_oauth: false };
  }
}

/**
 * Login action
 */
export async function loginAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState<TwoFactorChallengeData | EmailVerificationRequired>> {
  try {
    const validation = validateFormData(loginSchema, formData);

    if (!validation.success) {
      return {
        success: false,
        error: validation.message,
        fieldErrors: validation.errors,
      };
    }

    const { email, password } = validation.data;

    // Check for callbackUrl (set by middleware when session expired)
    const callbackUrl = formData.get('callbackUrl')?.toString();

    const response = await fetch(`${config.api.rootURL}${ROOT_API_ENDPOINTS.AUTH.LOGIN}`, {
      method: 'POST',
      headers: await apiHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }),
      body: new URLSearchParams({ email, password }),
    });

    if (!response.ok) {
      // A proxy error page (HTML 502) is not JSON: fall back to the generic message.
      const res = await response.json().catch(() => ({}));
      // Right password, unconfirmed email: the API just emailed a code.
      if (response.status === 403 && (res.error ?? res.detail) === EMAIL_NOT_VERIFIED) {
        return { success: true, error: null, data: { verify_email: true, email } };
      }
      return {
        success: false,
        error: res.error || 'Incorrect email or password. Please check your credentials and try again.',
      };
    }

    const parsed = loginResponse.safeParse(await response.json().catch(() => null));
    if (!parsed.success) {
      logger.warn({ issues: parsed.error.issues }, 'unexpected login response');
      return { success: false, error: UNEXPECTED_ANSWER };
    }
    const res = parsed.data;

    // 2FA challenge — partial token returned, full login deferred
    if ('partial_token' in res) {
      return { success: true, error: null, data: twoFactorChallenge(res, callbackUrl) };
    }

    await startSession(res, response, email);

    // Redirect to callback URL if provided (user was redirected to login from an expired session),
    // otherwise redirect to the core dashboard
    const destination = sanitizePostLoginRedirect(callbackUrl);
    redirect(destination);
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) {
      throw err;
    }

    return {
      success: false,
      error: err instanceof Error ? err.message : 'Something went wrong during sign-in. Please try again.',
    };
  }
}

const COMMUNITY_REGISTER_ERRORS: Record<string, string> = {
  invitation_invalid: 'This invitation is no longer valid. Ask your administrator for a new one.',
  registration_closed: 'Registration is closed on this instance. Ask your administrator to invite you.',
};

/**
 * Register action
 */
export async function registerAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState<EmailVerificationRequired | SignedIn | TwoFactorChallengeData>> {
  try {
    // Convert 'on'/'off' checkbox to boolean for Zod
    const raw = Object.fromEntries(formData.entries()) as Record<string, unknown>;
    raw.terms = formData.get('terms') === 'on';

    const result = registerSchema.safeParse(raw);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const path = issue.path.join('.');
        if (path && !fieldErrors[path]) {
          fieldErrors[path] = issue.message;
        }
      }
      return {
        success: false,
        error: Object.values(fieldErrors)[0] || 'Some fields are invalid. Please review the form and try again.',
        fieldErrors,
      };
    }

    const { name, email, password } = result.data;

    // Build form body; omit password when undefined (passwordless account)
    // terms_version: the API records which Terms were accepted, and when.
    const formBody: Record<string, string> = { name, email, terms_version: LEGAL_TERMS_VERSION };
    if (password) formBody.password = password;
    const invitationToken = formData.get('invitation_token')?.toString();
    if (invitationToken) formBody.invitation_token = invitationToken;

    const response = await fetch(`${config.api.rootURL}${ROOT_API_ENDPOINTS.AUTH.REGISTER}`, {
      method: 'POST',
      headers: await apiHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }),
      body: new URLSearchParams(formBody),
    });

    if (!response.ok) {
      // A proxy error page (HTML 502) is not JSON: fall back to the generic message.
      const res = await response.json().catch(() => ({}));
      // Community: stable codes from the API, never shown raw.
      const known = COMMUNITY_REGISTER_ERRORS[res.error as string];
      if (known) return { success: false, error: known, code: res.error };
      return {
        success: false,
        error: res.error || 'Could not create your account. The email may already be registered.',
      };
    }

    // No session yet: the API emailed a code, entered on the next step (VerifyEmailStep).
    const parsed = registerResponse.safeParse(await response.json().catch(() => null));
    if (!parsed.success) {
      logger.warn({ issues: parsed.error.issues }, 'unexpected register response');
      return { success: false, error: UNEXPECTED_ANSWER };
    }
    const res = parsed.data;
    // Community edition: no email step, the API answers like a login.
    if ('partial_token' in res) {
      return { success: true, error: null, data: twoFactorChallenge(res) };
    }
    if ('data' in res) {
      await startSession(res, response, email);
      return { success: true, error: null, data: { signed_in: true } };
    }
    if (!res.verification_required) {
      return { success: true, error: null, message: res.message };
    }
    return { success: true, error: null, data: { verify_email: true, email } };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Something went wrong during registration. Please try again.',
    };
  }
}

/**
 * Logout action
 */
export async function logoutAction(): Promise<void> {
  // Ask Root API to clear the server-side session (Redis) and blacklist the JWT
  let idpLogoutUrl: string | null = null;
  try {
    const cookieStore = await cookies();
    const { cookieNames } = config.auth;
    const token = await decryptToken(cookieStore.get(cookieNames.token)?.value);
    const sessionCookie = cookieStore.get('session')?.value;
    const res = await fetch(`${config.api.rootURL}${ROOT_API_ENDPOINTS.AUTH.LOGOUT}`, {
      method: 'POST',
      headers: {
        // Send the JWT so the backend can add it to the blacklist.
        // Without this the token would remain usable until natural expiry.
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(sessionCookie ? { Cookie: `session=${sessionCookie}` } : {}),
        'X-TAUTO-FRONT': '1',
      },
    });
    if (res.ok) {
      const body = await res.json().catch(() => ({}));
      idpLogoutUrl = body?.idp_logout_url ?? null;
    }
  } catch {
    // ignore
  }

  await clearAuthCookies();
  // Also drop the Root API session cookie we proxied to the frontend domain.
  try {
    const cookieStore = await cookies();
    cookieStore.delete('session');
  } catch {
    // ignore
  }
  revalidateTag('sso-status');
  revalidateTag('namespaces');
  revalidateTag('invitations');

  // For SSO users, call the IdP's end_session_endpoint as a server-side
  // background request to invalidate the Keycloak session via id_token_hint.
  // We do NOT redirect the browser there — that would require registering
  // post_logout_redirect_uri in Keycloak and would strand the user on the IdP's page.
  if (idpLogoutUrl) {
    try {
      await fetch(idpLogoutUrl, { method: 'GET' });
    } catch {
      // Non-critical: local logout is already complete
    }
  }
  redirect(ROUTES.LOGIN);
}
