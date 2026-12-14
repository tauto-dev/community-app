import { isProduction } from '@/config/env';

/**
 * Attributes that delete a cookie: use with `set(name, '', expiredCookie())`.
 * A plain `delete` sends no `Secure`, and the browser ignores that for the
 * `__Host-` cookies production uses (config/app.config.ts), so the session
 * outlived sign-out. Matches the `path`/`secure` every auth cookie is set with.
 */
export function expiredCookie() {
  return { path: '/', secure: isProduction, expires: new Date(0), maxAge: 0 };
}
