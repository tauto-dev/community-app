import { ROUTES } from '@/config/constants';

const BLOCKED_REDIRECT_PREFIXES = ['/authentication'];
// Auth-area pages a signed-in user must land on after login: MCP client consent,
// and a namespace's SSO gate (a SCIM seat email links there; passing it is what
// turns the seat into membership).
const ALLOWED_AUTH_REDIRECTS = ['/authentication/mcp/consent', '/authentication/sso'];

/**
 * The `callbackUrl` a login redirect carries: the path *and* its query string,
 * so state held in the URL (e.g. `?runner=eu`, filters, pagination) survives
 * re-login. `search` may be `location.search` ("?a=1") or
 * `URLSearchParams#toString()` ("a=1").
 */
export function loginCallbackPath(pathname: string, search: string): string {
  const query = search.startsWith('?') ? search.slice(1) : search;
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * Returns a safe post-login destination.
 * - Only accepts app-internal paths
 * - Rejects protocol-relative/external targets
 * - Rejects auth-area routes (prevents login -> login/oauth loops)
 */
export function sanitizePostLoginRedirect(callbackUrl?: string): string {
  if (!callbackUrl) {
    return ROUTES.CORE;
  }

  // Reject protocol-relative / external-style values like //evil.com
  if (callbackUrl.startsWith('//')) {
    return ROUTES.CORE;
  }

  // Allow only internal absolute paths
  if (!callbackUrl.startsWith('/')) {
    return ROUTES.CORE;
  }

  try {
    const parsed = new URL(callbackUrl, 'http://localhost');
    const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;

    const allowed = ALLOWED_AUTH_REDIRECTS.includes(parsed.pathname);
    if (!allowed && BLOCKED_REDIRECT_PREFIXES.some((prefix) => normalized.startsWith(prefix))) {
      return ROUTES.CORE;
    }

    return normalized;
  } catch {
    return ROUTES.CORE;
  }
}
