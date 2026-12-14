/**
 * Next.js Middleware
 *
 * Runs on every matched route BEFORE server components render.
 * Performs optimistic session validation by checking auth cookies:
 *  - Protected routes → redirect to login if session is missing or expired
 *  - Public routes → redirect to /core if session is valid
 *  - Token nearing expiry → silently refresh (sliding session)
 *
 * This is the earliest interception point for expired sessions,
 * preventing "context errors" from API calls with stale tokens.
 */

import { expiredCookie } from '@/lib/auth/expired-cookie';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { config as appConfig } from '@/config/app.config';
import { env, isProduction, envError } from '@/config/env';
import { parseBackendSessionCookie } from '@/lib/auth/backend-cookie';
import { ROOT_API_ENDPOINTS, AUTH_REDIRECT_REASON_PARAM, AUTH_REDIRECT_REASON, ROUTES } from '@/config/constants';
import { createServerLogger } from '@/lib/logger/server';
import { getJwtLifetimeMs } from '@/lib/api/root-config';
import { decryptToken, encryptToken } from '@/lib/auth/token-crypto';
import { loginCallbackPath } from '@/lib/auth/redirect';
import { redactSecretPath } from '@/lib/redact-secret-path';
import { contentSecurityPolicy, originOf } from '@/lib/csp';

const logger = createServerLogger('middleware');

const { publicRoutes, cookieNames } = appConfig.auth;
const ROOT_API_URL = env.ROOT_API_URL;
// Middleware runs in the Edge runtime, so read the refresh window from env
// instead of fetching /config on every request. Server components can still
// use getTokenRefreshBufferMs() when they need the backend-authored value.
const TOKEN_REFRESH_BUFFER_MS = env.TOKEN_REFRESH_BUFFER_MINUTES * 60 * 1000;

/**
 * Attempt to refresh the JWT token by calling the API.
 * Returns the updated response with new cookies, or null if refresh failed.
 */
async function refreshToken(
  request: NextRequest,
  token: string,
  response: NextResponse,
  traceparent: string,
): Promise<NextResponse | null> {
  try {
    const sessionCookie = request.cookies.get('session')?.value;

    const apiResponse = await fetch(`${ROOT_API_URL}${ROOT_API_ENDPOINTS.AUTH.REFRESH}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-TAUTO-FRONT': '1',
        'traceparent': traceparent,
        ...(sessionCookie ? { Cookie: `session=${sessionCookie}` } : {}),
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!apiResponse.ok) return null;

    const res = await apiResponse.json();
    const newExp = res.exp || Date.now() + (await getJwtLifetimeMs());
    const newExpDate = new Date(newExp);

    // Set updated auth cookies on the response
    response.cookies.set(cookieNames.token, await encryptToken(res.data), {
      path: '/',
      expires: newExpDate,
      secure: isProduction,
      httpOnly: true,
      sameSite: 'lax',
    });
    response.cookies.set(cookieNames.expiration, newExp.toString(), {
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

    // Forward any session cookie updates from the API, preserving max-age so
    // the session persists for the full backend-configured lifetime (default 24h).
    const backendCookie = parseBackendSessionCookie(apiResponse.headers.get('set-cookie'));
    if (backendCookie) {
      response.cookies.set(backendCookie.name, backendCookie.value, backendCookie.options);
    }

    return response;
  } catch {
    logger.warn({ trace_id: traceparent.split('-')[1] ?? 'unknown' }, 'token.refresh_failed');
    return null;
  }
}

export async function proxy(request: NextRequest) {
  // ── Env validation gate ────────────────────────────────────────────
  // If Zod validation failed at startup, block every request with a 500.
  // The detailed error was already logged once to the console by env.ts.
  if (envError) {
    return new NextResponse(
      'Internal Server Error: invalid environment configuration. Check server logs.',
      { status: 500, headers: { 'Content-Type': 'text/plain' } },
    );
  }

  const { pathname } = request.nextUrl;
  // Per-request script nonce: Next.js reads it from the request's CSP header
  // and stamps its own scripts; the root layout reads x-nonce for ours.
  const nonce = btoa(crypto.randomUUID());
  const csp = contentSecurityPolicy(nonce, !isProduction, [
    ...originOf(env.NEXT_PUBLIC_OTEL_EXPORTER_OTLP_ENDPOINT),
    ...originOf(env.NEXT_PUBLIC_SENTRY_DSN),
  ]);
  // Continue a trace the browser already started (client-side fetch/XHR/Server
  // Action calls carry a real `traceparent` once the OTel Web SDK's fetch/xhr
  // auto-instrumentation is active — see lib/telemetry/client.ts). A fresh
  // document navigation has no such header (browser navigations aren't
  // instrumented, only same-page fetch calls are), so this is the fallback
  // that starts a new root trace exactly as before.
  //
  // This is the root span for every backend call this request makes: the
  // middleware matcher excludes /api, and fetchAPI (lib/api/fetcher.ts)
  // forwards this same header on to root/tenant/billing, so losing it here
  // would disconnect the whole browser-to-API trace, not just this hop.
  const inbound = request.headers.get('traceparent');
  const isValidTraceparent = inbound != null && /^00-[0-9a-f]{32}-[0-9a-f]{16}-0[01]$/.test(inbound);
  const traceparent = isValidTraceparent
    ? inbound
    : `00-${crypto.randomUUID().replace(/-/g, '')}-${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}-01`;
  const traceId = traceparent.split('-')[1] ?? 'unknown';
  const spanId = traceparent.split('-')[2] ?? 'unknown';
  const startTime = performance.now();
  logger.info({ trace_id: traceId, span_id: spanId, method: request.method, path: redactSecretPath(pathname) }, 'request.started');

  // Read auth cookies. rawToken keeps the on-wire value so stale/legacy
  // cookies can still be detected and cleared; token is the usable JWT.
  const rawToken = request.cookies.get(cookieNames.token)?.value;
  const token = await decryptToken(rawToken);
  const expiration = request.cookies.get(cookieNames.expiration)?.value;

  // Determine session validity
  const expirationTimestamp = expiration ? parseInt(expiration, 10) : undefined;
  const isAuthenticated = !!(
    token &&
    expirationTimestamp &&
    !Number.isNaN(expirationTimestamp) &&
    Date.now() < expirationTimestamp
  );

  const isPublicRoute = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/')
  );

  const isAuthEntryRoute =
    pathname === '/authentication/login' ||
    pathname.startsWith('/authentication/login/') ||
    pathname === '/authentication/register' ||
    pathname.startsWith('/authentication/register/');

  // Server Action calls (e.g. getSessionStatus polling from an already-expired
  // page) must not be hard-redirected here: middleware's 3xx isn't wrapped in
  // the action-response envelope the client's action runtime expects, so it
  // surfaces as "unexpected response from the server" instead of being
  // followed. Actions that need auth call requireAuth()/redirect() themselves,
  // which the action runtime *does* know how to follow.
  const isServerAction = request.headers.get('next-action') !== null;

  // --- Protected route with expired / missing session → redirect to login ---
  if (!isPublicRoute && !isAuthenticated && !isServerAction) {
    const loginUrl = new URL('/authentication/login', request.url);

    // Preserve the intended destination so we can redirect back after login
    if (pathname !== '/') {
      loginUrl.searchParams.set('callbackUrl', loginCallbackPath(pathname, request.nextUrl.search));
    }

    // A token/expiration cookie was present but is no longer valid → the
    // session expired (vs. never having logged in). Surface that on the
    // login page instead of silently dropping the user on a bare form.
    // rawToken (not token) so legacy/undecryptable cookies count as stale too.
    if (rawToken || expiration) {
      loginUrl.searchParams.set(AUTH_REDIRECT_REASON_PARAM, AUTH_REDIRECT_REASON.SESSION_EXPIRED);
    }

    const response = NextResponse.redirect(loginUrl);

    // Clear stale session cookies so the login page doesn't see leftover
    // auth state. lastLoginEmail is intentionally kept (non-httpOnly,
    // low-sensitivity) so the login page can prefill the email step.
    if (rawToken || expiration) {
      response.cookies.set(cookieNames.token, '', expiredCookie());
      response.cookies.set(cookieNames.expiration, '', expiredCookie());
      response.cookies.set(cookieNames.username, '', expiredCookie());
    }

    logger.info({ trace_id: traceId, path: redactSecretPath(pathname), reason: 'unauthenticated' }, 'request.redirect');
    response.headers.set('X-Request-ID', traceId.slice(0, 16));
    return response;
  }

  // --- Authenticated user on auth entry pages → redirect to /core ---
  // Keep utility pages such as /access-denied and /network-error reachable.
  if (isAuthenticated && isAuthEntryRoute) {
    logger.debug({ trace_id: traceId, reason: 'already_authenticated' }, 'request.redirect');
    const response = NextResponse.redirect(new URL('/core', request.url));
    response.headers.set('X-Request-ID', traceId.slice(0, 16));
    return response;
  }

  // --- Authenticated user on home → redirect to /core ---
  if (pathname === '/' && isAuthenticated) {
    logger.debug({ trace_id: traceId, reason: 'root_to_core' }, 'request.redirect');
    const response = NextResponse.redirect(new URL('/core', request.url));
    response.headers.set('X-Request-ID', traceId.slice(0, 16));
    return response;
  }

  // --- Authenticated user on /core → redirect to last namespace if known ---
  // Reading the cookie server-side avoids the client-side hydration race
  // where unstable_cache may miss (token rotation) and deliver empty namespaces.
  // The footer's "Cancel subscription" link (ROUTES.CANCEL_SUBSCRIPTION) lands
  // on that workspace's billing subscription section — or on the selector.
  const isCancelEntry = pathname === ROUTES.CANCEL_SUBSCRIPTION;
  if ((pathname === '/core' || isCancelEntry) && isAuthenticated) {
    const lastNs = request.cookies.get(cookieNames.lastNamespace)?.value;
    const decoded = lastNs ? decodeURIComponent(lastNs) : '';
    // Basic sanity: namespace should be a simple slug, no slashes or dots
    const target = decoded && /^[a-zA-Z0-9_-]+$/.test(decoded)
      ? isCancelEntry ? `${ROUTES.billing(decoded)}#section-billing-subscription` : `/core/${decoded}`
      : isCancelEntry ? ROUTES.CORE : null;
    if (target) {
      logger.debug({ trace_id: traceId, target }, 'request.redirect');
      const response = NextResponse.redirect(new URL(target, request.url));
      response.headers.set('X-Request-ID', traceId.slice(0, 16));
      return response;
    }
  }

  // --- Sliding session: refresh token if expiring soon ---
  if (isAuthenticated && token && expirationTimestamp) {
    const timeUntilExpiry = expirationTimestamp - Date.now();
    if (timeUntilExpiry < TOKEN_REFRESH_BUFFER_MS) {
      const requestHeadersForRefresh = new Headers(request.headers);
      requestHeadersForRefresh.set('traceparent', traceparent);
      requestHeadersForRefresh.set('x-trace-id', traceId);
      requestHeadersForRefresh.set('x-nonce', nonce);
      requestHeadersForRefresh.set('Content-Security-Policy', csp);
      const response = NextResponse.next({ request: { headers: requestHeadersForRefresh } });
      response.headers.set('Content-Security-Policy', csp);
      const refreshed = await refreshToken(request, token, response, traceparent);
      if (refreshed) {
        logger.info({ trace_id: traceId, span_id: spanId }, 'token.refreshed');
        refreshed.headers.set('X-Request-ID', traceId.slice(0, 16));
        return refreshed;
      }
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('traceparent', traceparent);
  requestHeaders.set('x-trace-id', traceId);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);

  if (isAuthenticated) {
    const username = request.cookies.get(cookieNames.username)?.value;
    if (username) {
      response.cookies.set(cookieNames.username, username, {
        path: '/',
        secure: isProduction,
        httpOnly: false,
        sameSite: 'lax',
        ...(expirationTimestamp ? { expires: new Date(expirationTimestamp) } : {}),
      });
    }
  }

  const durationMs = Math.round(performance.now() - startTime);
  logger.info({ trace_id: traceId, span_id: spanId, durationMs }, 'request.completed');
  response.headers.set('X-Request-ID', traceId.slice(0, 16));
  return response;
}

/**
 * Match all routes except:
 *  - API routes
 *  - Next.js internals (_next/static, _next/image)
 *  - Static files (favicon, images, etc.)
 */
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|woff2?)$).*)'],
};
