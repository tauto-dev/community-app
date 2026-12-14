import { headers as getIncomingHeaders } from 'next/headers';
import { redirect } from 'next/navigation';
import { clearAuthCookies } from '@/lib/auth/cookies';
import { ROUTES, HTTP_STATUS, AUTH_REDIRECT_REASON_PARAM, AUTH_REDIRECT_REASON } from '@/config/constants';
import type { ErrorResponse } from '@/types/api.types';
import { APIError, ForbiddenError, NotFoundError, ValidationError, NetworkError } from './errors';
import { createServerLogger } from '@/lib/logger/server';
import { mergeAbortSignals } from '@/lib/utils/abort';

const logger = createServerLogger('api-fetcher');

/**
 * Parse response body
 */
export async function parseResponse(response: Response): Promise<any> {
  const contentType = response.headers.get('content-type');
  
  if (contentType?.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return {};
    }
  }
  
  return {};
}

/** The API's 401 messages that mean the session itself is gone (shared/security/auth.py). */
const SESSION_401_MESSAGES = new Set([
  'Token has expired',
  'Invalid token',
  'Token has been revoked',
  "Token not found in request's header",
  'User not found',
  'Session invalidated — please log in again',
]);

/**
 * Handle HTTP errors
 */
export async function handleHTTPError(code: number, body: ErrorResponse, url: string, throwOnForbidden?: boolean, throwOnUnauthorized?: boolean): Promise<never> {
  const message = body.message || body.error || 'Request failed';
  const error = body.error || `HTTP ${code}`;
  logger.warn({ statusCode: code, url, error: message }, 'api error');
  
  switch (code) {
    case HTTP_STATUS.UNAUTHORIZED:
      // throwOnUnauthorized is for a 401 that rejects a credential (wrong password), not
      // one that says the session ended: that one still goes to the login page.
      if (throwOnUnauthorized && !SESSION_401_MESSAGES.has(message)) throw new APIError(code, message, error, body);
      // Keep the last-login-email cookie so the login page can prefill the email step.
      await clearAuthCookies({ preserveLoginEmail: true });
      redirect(`${ROUTES.LOGIN}?${AUTH_REDIRECT_REASON_PARAM}=${AUTH_REDIRECT_REASON.SESSION_EXPIRED}`);

    case HTTP_STATUS.FORBIDDEN: {
      // SSO enforcement: the API returns "SSO authentication required"
      // when the user hasn't completed namespace-scoped SSO.
      const detail = body.detail || body.message || '';
      if (detail === 'SSO authentication required') {
        const urlObj = new URL(url);
        const namespace = urlObj.searchParams.get('namespace');
        if (namespace) {
          redirect(`/authentication/sso?namespace=${encodeURIComponent(namespace)}`);
        }
      }
      // When the caller opts in, throw instead of redirecting so that the
      // server component can gracefully degrade (e.g. show an empty section).
      if (throwOnForbidden) {
        throw new ForbiddenError(message);
      }
      const urlObj = new URL(url);
      const namespace = urlObj.searchParams.get('namespace');
      redirect(namespace ? `${ROUTES.ACCESS_DENIED}?namespace=${namespace}` : ROUTES.ACCESS_DENIED);
    }
      
    case HTTP_STATUS.NOT_FOUND:
      throw new NotFoundError(message);
      
    case HTTP_STATUS.BAD_REQUEST:
    // 422 is what the API answers for a request that fails validation.
    case 422:
      throw new ValidationError(message, body);
      
    default:
      throw new APIError(code, message, error, body);
  }
}

/**
 * Fetch with retry logic
 */
function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

function isTerminalFetchError(error: Error): boolean {
  return error.name === 'AbortError' || error.name === 'TimeoutError';
}

export async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries: number,
  timeoutMs: number
): Promise<Response> {
  const { signal, ...requestOptions } = options;
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        ...requestOptions,
        signal: mergeAbortSignals(signal, timeoutMs),
      });
      
      return response;
    } catch (error) {
      lastError = toError(error);
      
      // Don't retry caller cancellations or deadline timeouts.
      if (isTerminalFetchError(lastError)) {
        break;
      }
      
      if (attempt < retries) {
        // Exponential backoff: 1s, 2s, 4s
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
  }
  
  throw new NetworkError(lastError?.message || 'Network request failed');
}


/** Add forwarded-IP, W3C trace context and request-id headers (mutates headers). */
export async function applyTraceHeaders(headers: Record<string, string>): Promise<void> {
  // Propagate W3C trace context from the incoming request (best-effort: skips gracefully
  // inside unstable_cache where headers() is unavailable, and in Edge runtime).
  try {
    const incoming = await getIncomingHeaders();
    // The API sees this server, not the browser: pass on the address our
    // ingress appended (the last hop, never the first, which the client
    // sets) for its per-IP rate limits. The API trusts it only from this
    // server's network (FORWARDED_ALLOW_IPS).
    const clientIp = incoming.get('x-forwarded-for')?.split(',').at(-1)?.trim();
    if (clientIp && /^[0-9a-fA-F:.]{2,45}$/.test(clientIp)) {
      headers['X-Forwarded-For'] = clientIp;
    }
    const tp = incoming.get('traceparent');
    if (tp) {
      headers['traceparent'] = tp;
      const traceId = tp.split('-')[1];
      if (traceId && !headers['X-Request-ID']) {
        headers['X-Request-ID'] = traceId.slice(0, 16);
      }
    }
  } catch {
    // headers() unavailable — degrade gracefully
  }
  if (!headers['X-Request-ID']) {
    headers['X-Request-ID'] = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  }
}

/**
 * Headers for a raw `fetch` to the API from this server (sign-in calls that
 * do not go through `fetchAPI`): the front marker plus the browser's address
 * and trace context. Without the address the API keys its per-IP sign-in
 * limits on this server, so every user shared one budget.
 */
export async function apiHeaders(base: Record<string, string> = {}): Promise<Record<string, string>> {
  const headers = { ...base, 'X-TAUTO-FRONT': '1' };
  await applyTraceHeaders(headers);
  return headers;
}
