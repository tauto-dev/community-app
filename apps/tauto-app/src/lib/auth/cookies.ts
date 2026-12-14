/**
 * Cookie utilities
 * Server-side cookie management with proper typing
 */

import { expiredCookie } from '@/lib/auth/expired-cookie';
import { cookies } from 'next/headers';
import { config } from '@/config/app.config';
import { isProduction } from '@/config/env';
import { parseBackendSessionCookie } from '@/lib/auth/backend-cookie';
import { decryptToken, encryptToken } from '@/lib/auth/token-crypto';

export interface CookieOptions {
  maxAge?: number;
  expires?: Date;
  path?: string;
  domain?: string;
  secure?: boolean;
  httpOnly?: boolean;
  sameSite?: 'strict' | 'lax' | 'none';
}

/**
 * Set a cookie
 */
export async function setCookie(
  name: string,
  value: string,
  options?: CookieOptions
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(name, value, {
    path: '/',
    secure: isProduction,
    httpOnly: true,
    sameSite: 'lax',
    ...options,
  });
}

/**
 * Forward a backend `Set-Cookie` session cookie (e.g. FastAPI `session=...`) to the browser.
 *
 * Used when the Root API issues/rotates a server-side session (Redis) during login.
 */
export async function forwardBackendSessionCookie(
  setCookieHeader: string | null
): Promise<void> {
  const cookie = parseBackendSessionCookie(setCookieHeader);
  if (!cookie) return;
  await setCookie(cookie.name, cookie.value, cookie.options);
}

/**
 * Delete a cookie
 */
export async function deleteCookie(name: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(name, '', expiredCookie());
}

/**
 * Get all auth cookies
 */
export async function getAuthCookies() {
  const cookieStore = await cookies();
  const { cookieNames } = config.auth;

  const decodeCookieValue = (value: string | undefined) => {
    if (!value) return value;
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  };
  
  return {
    // Stored encrypted; undefined on legacy/tampered values = unauthenticated.
    token: await decryptToken(cookieStore.get(cookieNames.token)?.value),
    expiration: cookieStore.get(cookieNames.expiration)?.value,
    // Cookie values may be percent-encoded (e.g. spaces as `%20`).
    username: decodeCookieValue(cookieStore.get(cookieNames.username)?.value),
    lastLoginEmail: decodeCookieValue(cookieStore.get(cookieNames.lastLoginEmail)?.value),
  };
}

/**
 * Set auth cookies.
 *
 * `email` (the literal address used to authenticate — not necessarily equal
 * to `username`, which is the backend account's display identifier) is
 * optional because the 2FA verify step doesn't always have it in scope.
 */
export async function setAuthCookies(
  token: string,
  expiration: number,
  username: string,
  email?: string
): Promise<void> {
  const { cookieNames } = config.auth;
  const expirationDate = new Date(expiration);

  await setCookie(cookieNames.token, await encryptToken(token), { expires: expirationDate });
  await setCookie(cookieNames.expiration, expiration.toString(), { expires: expirationDate });
  await setCookie(cookieNames.username, username, {
    expires: expirationDate,
    httpOnly: false,
  });
  if (email) {
    // Independent of the JWT lifetime: the re-login modal reads this to prefill
    // the email step, and the session may sit expired for days before the user
    // returns. Tying it to `expirationDate` means the browser drops it the moment
    // the token expires, leaving the field blank on a real (unmodified) expiry.
    const emailCookieMaxAgeMs =
      config.auth.lastLoginEmailMaxAgeDays * 24 * 60 * 60 * 1000;
    await setCookie(cookieNames.lastLoginEmail, email, {
      expires: new Date(Date.now() + emailCookieMaxAgeMs),
      httpOnly: false,
    });
  }
}

/**
 * Clear auth cookies.
 *
 * `preserveLoginEmail` leaves the (non-httpOnly, low-sensitivity)
 * last-login-email cookie in place so the login page can prefill the email
 * field on a session-expiry redirect. Explicit logout should always do a
 * full clear.
 */
export async function clearAuthCookies(options?: { preserveLoginEmail?: boolean }): Promise<void> {
  const { cookieNames } = config.auth;

  await deleteCookie(cookieNames.token);
  await deleteCookie(cookieNames.expiration);
  await deleteCookie(cookieNames.username);
  if (!options?.preserveLoginEmail) {
    await deleteCookie(cookieNames.lastLoginEmail);
  }
}
