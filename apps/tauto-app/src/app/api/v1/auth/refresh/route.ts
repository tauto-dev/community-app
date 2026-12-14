/**
 * Token refresh Route Handler (BFF endpoint)
 *
 * This is a server-side proxy route. It is the only HTTP endpoint that should
 * be used when explicit token refresh is needed outside of middleware.
 *
 * Architecture:
 *   Browser → /api/v1/auth/refresh (Next.js server) → Root API /api/v1/auth/refresh
 *
 * The client never talks to the Root API directly. Tokens are stored in
 * httpOnly cookies and are never accessible to browser JavaScript.
 *
 * Typical callers:
 *   - Internal Server Actions that need a fresh token before a long operation
 *   - Future client components that trigger refresh via same-origin fetch
 *     (still server-side execution — the browser only reaches Next.js)
 *
 * Note: Proactive sliding-session refresh is handled automatically by
 * middleware on every request; this route is for explicit/on-demand refresh.
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { config } from '@/config/app.config';
import { ROOT_API_ENDPOINTS } from '@/config/constants';
import { isProduction } from '@/config/env';
import { parseBackendSessionCookie } from '@/lib/auth/backend-cookie';
import { createServerLogger } from '@/lib/logger/server';
import { getJwtLifetimeMs } from '@/lib/api/root-config';
import { decryptToken, encryptToken } from '@/lib/auth/token-crypto';

const logger = createServerLogger('api:auth:refresh');

/** Root API's /auth/refresh response body — `data` is the new encrypted JWT. */
interface RefreshResponse {
  data: string;
  exp?: number;
  username: string;
}

export async function POST(_request: NextRequest): Promise<NextResponse> {
  const cookieStore = await cookies();
  const { cookieNames } = config.auth;

  const token = await decryptToken(cookieStore.get(cookieNames.token)?.value);
  const sessionCookie = cookieStore.get('session')?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const backendRes = await fetch(
      `${config.api.rootURL}${ROOT_API_ENDPOINTS.AUTH.REFRESH}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'X-TAUTO-FRONT': '1',
          ...(sessionCookie ? { Cookie: `session=${sessionCookie}` } : {}),
        },
        signal: AbortSignal.timeout(5_000),
      }
    );

    if (!backendRes.ok) {
      logger.warn({ status: backendRes.status }, 'token.refresh_backend_failed');
      return NextResponse.json({ error: 'Refresh failed' }, { status: 401 });
    }

    const res: RefreshResponse = await backendRes.json();
    // Prefer the expiration timestamp returned by the API; fall back to a
    // locally computed one so the frontend always stores a valid exp cookie.
    const newExp: number = res.exp ?? Date.now() + (await getJwtLifetimeMs());
    const newExpDate = new Date(newExp);

    const response = NextResponse.json({ success: true });

    response.cookies.set(cookieNames.token, await encryptToken(res.data), {
      path: '/',
      expires: newExpDate,
      secure: isProduction,
      httpOnly: true,
      sameSite: 'lax',
    });
    response.cookies.set(cookieNames.expiration, String(newExp), {
      path: '/',
      expires: newExpDate,
      secure: isProduction,
      httpOnly: true,
      sameSite: 'lax',
    });
    response.cookies.set(cookieNames.username, res.username, {
      path: '/',
      expires: newExpDate,
      secure: isProduction,
      httpOnly: false,
      sameSite: 'lax',
    });

    // Forward any session cookie rotation from the backend (e.g. Redis session),
    // preserving max-age so the session cookie persists for the full backend lifetime.
    const backendCookie = parseBackendSessionCookie(backendRes.headers.get('set-cookie'));
    if (backendCookie) {
      response.cookies.set(backendCookie.name, backendCookie.value, backendCookie.options);
    }

    logger.info('token.refreshed');
    return response;
  } catch (err) {
    logger.error({ err }, 'token.refresh_error');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
