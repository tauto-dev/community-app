/**
 * The API's own session cookie, re-issued on this origin.
 *
 * The root API answers login and refresh with a `Set-Cookie` for its
 * server-side session. The browser never talks to the API directly, so the
 * proxy, the refresh route and the login actions each re-set that cookie
 * themselves. This is the one place that decides how: three inline copies had
 * already drifted (two of them lost the `Secure` flag).
 *
 * No `next/headers` here: `proxy.ts` imports this too.
 */
import { isProduction } from '@/config/env';

export interface BackendSessionCookie {
  name: string;
  value: string;
  options: {
    path: '/';
    secure: boolean;
    httpOnly: true;
    sameSite: 'lax';
    maxAge?: number;
    expires?: Date;
  };
}

/** The first cookie of a backend `Set-Cookie` header, or null when there is none to forward. */
export function parseBackendSessionCookie(
  setCookieHeader: string | null | undefined,
): BackendSessionCookie | null {
  if (!setCookieHeader) return null;

  const first = setCookieHeader.split(';', 1)[0] ?? '';
  const eq = first.indexOf('=');
  if (eq <= 0) return null;
  const name = first.slice(0, eq).trim();
  const value = first.slice(eq + 1);
  if (!name || !value) return null;

  // Lifetime is kept so the cookie lasts as long as the backend session does.
  const maxAge = Number(setCookieHeader.match(/max-age=([^;]+)/i)?.[1]);
  const expiresRaw = setCookieHeader.match(/expires=([^;]+)/i)?.[1];
  const expires = expiresRaw ? new Date(expiresRaw) : undefined;

  return {
    name,
    value,
    options: {
      path: '/',
      secure: isProduction,
      httpOnly: true,
      sameSite: 'lax',
      ...(Number.isFinite(maxAge) && maxAge > 0 ? { maxAge } : {}),
      ...(expires && !Number.isNaN(expires.getTime()) ? { expires } : {}),
    },
  };
}
