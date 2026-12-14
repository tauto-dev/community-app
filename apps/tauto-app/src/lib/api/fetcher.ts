/**
 * API fetcher with error handling and retries
 * Server-side only - for use in Server Components
 * Note: This file runs on the server (imported by Server Components)
 * For client components, use server actions from @/server/actions
 */
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { getAuthToken, getSession } from '@/lib/auth/session';
import { clearAuthCookies } from '@/lib/auth/cookies';
import { config } from '@/config/app.config';
import { ROUTES, AUTH_REDIRECT_REASON_PARAM, AUTH_REDIRECT_REASON } from '@/config/constants';
import type { APIResponse } from '@/types/api.types';
import { NetworkError } from './errors';
import { createServerLogger } from '@/lib/logger/server';
import { CSRF_PROTECTED_METHODS, getBaseURL, type FetchOptions } from './fetcher-types';
import { getCsrfToken, invalidateCsrfToken } from './fetcher-csrf';
import { applyTraceHeaders, fetchWithRetry, handleHTTPError, parseResponse } from './fetcher-http';

const logger = createServerLogger('api-fetcher');

/**
 * Main fetch function
 * Use this for all API requests in Server Components and Server Actions
 * @param endpoint - API endpoint path
 * @param options - Fetch options including 'api' to specify root or tenant
 */
export async function fetchAPI<T = any>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<APIResponse<T>> {
  const {
    method = 'GET',
    body,
    token,
    skipAuth = false,
    skipCsrf = false,
    retries = config.api.retries,
    timeoutMs = config.api.timeout,
    json: sendJson = false,
    headers: customHeaders,
    api: apiTarget = 'root',
    baseURL: baseURLOverride,
    throwOnForbidden,
    throwOnUnauthorized,
    ...fetchOptions
  } = options;
  
  const baseURL = baseURLOverride ?? getBaseURL(apiTarget);
  
  try {
    // ── Pre-flight session check ──────────────────────────────────────
    // Verify the token hasn't expired *before* making the API call.
    // This avoids round-tripping to the backend only to get a 401,
    // which can surface as confusing context errors in server actions.
    // Only run for mutating requests — GET requests may run inside
    // unstable_cache where cookies() is not available.
    if (!skipAuth && CSRF_PROTECTED_METHODS.has(method)) {
      const session = await getSession();
      if (!session.isAuthenticated) {
        // Keep the last-login-email cookie so the login page can prefill the
        // email step — same as the 401 path and the middleware.
        await clearAuthCookies({ preserveLoginEmail: true });
        redirect(`${ROUTES.LOGIN}?${AUTH_REDIRECT_REASON_PARAM}=${AUTH_REDIRECT_REASON.SESSION_EXPIRED}`);
      }
    }

    // Get auth token if not provided and not skipped
    const authToken = skipAuth ? undefined : (token ?? await getAuthToken());
    
    // Debug logging for auth issues
    if (!skipAuth && !authToken) {
      logger.warn({ endpoint }, 'no auth token available');
    }
    
    // Only access cookies for mutating requests (not cached)
    // GET requests may run inside unstable_cache where cookies() is not allowed
    let sessionCookie: string | undefined;
    let csrfToken: string | undefined;
    
    if (CSRF_PROTECTED_METHODS.has(method)) {
      const cookieStore = await cookies();
      sessionCookie = cookieStore.get('session')?.value;
      
      if (!skipCsrf) {
        csrfToken = await getCsrfToken(sessionCookie);
      }
    }
    
    // Build headers
    const headers: Record<string, string> = {
      'Content-Type': sendJson ? 'application/json' : 'application/x-www-form-urlencoded',
      ...(customHeaders as Record<string, string>),
    };
    
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    if (csrfToken) {
      headers['X-CSRFToken'] = csrfToken;
    }
    
    if (sessionCookie) {
      headers['Cookie'] = `session=${sessionCookie}`;
    }
    
    await applyTraceHeaders(headers);
    
    // Build request body
    let requestBody: string | undefined;
    if (body) {
      if (sendJson) {
        requestBody = JSON.stringify(body instanceof FormData ? Object.fromEntries(body.entries()) : body);
      } else if (body instanceof FormData) {
        requestBody = new URLSearchParams(Array.from(body.entries()) as [string, string][]).toString();
      } else {
        // An array value is a repeated field (`a=1&a=2`), what the API reads as a list.
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(body)) {
          for (const item of Array.isArray(value) ? value : [value]) params.append(key, String(item));
        }
        requestBody = params.toString();
      }
    }
    
    // Build full URL
    const fullURL = endpoint.startsWith('http') 
      ? endpoint 
      : `${baseURL}${endpoint}`;
    
    // Make request with retry logic
    const response = await fetchWithRetry(
      fullURL,
      {
        method,
        headers,
        body: requestBody,
        ...fetchOptions,
      },
      retries,
      timeoutMs
    );
    
    const code = response.status;
    const responseBody = await parseResponse(response);
    
    // Handle errors
    if (!response.ok) {
      // The API rejects a bad/expired CSRF token with 400 "CSRF token missing"
      // or "CSRF validation failed". Drop the memo so the retry mints a fresh
      // one rather than replaying the rejected token for the rest of its TTL.
      if (code === 400 && /csrf/i.test(JSON.stringify(responseBody ?? ''))) {
        invalidateCsrfToken();
      }
      await handleHTTPError(code, responseBody, fullURL, throwOnForbidden, throwOnUnauthorized);
    }
    
    // Success response
    // Extract 'data' field from response body if present, otherwise use whole body
    const resData = responseBody.data !== undefined ? responseBody.data : responseBody;
    return {
      res: resData as T,
      meta: responseBody.meta,
      message: responseBody.message || 'Request successful',
      error: '',
      code,
    };
    
  } catch (error) {
    // Re-throw redirect errors
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) {
      throw error;
    }

    // Network errors: log and let the caller decide what to do. This
    // deliberately does NOT call redirect() itself — fetchAPI has no way of
    // knowing whether it's being invoked from inside an `unstable_cache`-
    // wrapped function (many Server Component data-fetchers are), and
    // redirect()'s special control-flow throw is unsupported there — it
    // surfaces as a raw, unhandled "NEXT_REDIRECT" console error instead of
    // an actual navigation. Callers that want the network-error page either
    // catch NetworkError and redirect themselves from a plain (non-cached)
    // context, or let it propagate to the nearest error.tsx boundary.
    if (error instanceof NetworkError) {
      logger.error({ endpoint, error: error.message }, 'network error');
    }

    // Re-throw API errors
    throw error;
  }
}

/**
 * Convenience functions for HTTP methods
 * Each exported as an async function for "use server" compatibility
 */
export async function apiGet<T = any>(
  endpoint: string,
  options?: Omit<FetchOptions, 'method'>
): Promise<APIResponse<T>> {
  return fetchAPI<T>(endpoint, { ...options, method: 'GET' });
}

export async function apiPost<T = any>(
  endpoint: string,
  body?: Record<string, any>,
  options?: Omit<FetchOptions, 'method' | 'body'>
): Promise<APIResponse<T>> {
  return fetchAPI<T>(endpoint, { ...options, method: 'POST', body });
}

export async function apiPut<T = any>(
  endpoint: string,
  body?: Record<string, any>,
  options?: Omit<FetchOptions, 'method' | 'body'>
): Promise<APIResponse<T>> {
  return fetchAPI<T>(endpoint, { ...options, method: 'PUT', body });
}

export async function apiDelete<T = any>(
  endpoint: string,
  options?: Omit<FetchOptions, 'method'>
): Promise<APIResponse<T>> {
  return fetchAPI<T>(endpoint, { ...options, method: 'DELETE' });
}

/**
 * Convenient api object for Server Components
 * Usage: api.get(), api.post(), api.put(), api.delete()
 */
export const api = {
  get: apiGet,
  post: apiPost,
  put: apiPut,
  patch: <T = any>(endpoint: string, body?: Record<string, any>, options?: Omit<FetchOptions, 'method' | 'body'>) =>
    fetchAPI<T>(endpoint, { ...options, method: 'PATCH', body }),
  delete: apiDelete,
};

/**
 * Root API client - for auth, users, namespaces, invitations
 * Usage: rootApi.get('/namespaces'), rootApi.post('/auth/login', data)
 */
export const rootApi = {
  get: <T = any>(endpoint: string, options?: Omit<FetchOptions, 'method' | 'api'>) =>
    fetchAPI<T>(endpoint, { ...options, method: 'GET', api: 'root' }),
  post: <T = any>(endpoint: string, body?: Record<string, any>, options?: Omit<FetchOptions, 'method' | 'body' | 'api'>) =>
    fetchAPI<T>(endpoint, { ...options, method: 'POST', body, api: 'root' }),
  put: <T = any>(endpoint: string, body?: Record<string, any>, options?: Omit<FetchOptions, 'method' | 'body' | 'api'>) =>
    fetchAPI<T>(endpoint, { ...options, method: 'PUT', body, api: 'root' }),
  patch: <T = any>(endpoint: string, body?: Record<string, any>, options?: Omit<FetchOptions, 'method' | 'body' | 'api'>) =>
    fetchAPI<T>(endpoint, { ...options, method: 'PATCH', body, api: 'root' }),
  delete: <T = any>(endpoint: string, options?: Omit<FetchOptions, 'method' | 'api'>) =>
    fetchAPI<T>(endpoint, { ...options, method: 'DELETE', api: 'root' }),
};

/**
 * Tenant API client - for namespace-scoped resources
 * Usage: tenantApi.get('/my-namespace/projects'), tenantApi.post('/my-namespace/credentials', data)
 */
export const tenantApi = {
  get: <T = any>(endpoint: string, options?: Omit<FetchOptions, 'method' | 'api'>) =>
    fetchAPI<T>(endpoint, { ...options, method: 'GET', api: 'tenant' }),
  post: <T = any>(endpoint: string, body?: Record<string, any>, options?: Omit<FetchOptions, 'method' | 'body' | 'api'>) =>
    fetchAPI<T>(endpoint, { ...options, method: 'POST', body, api: 'tenant' }),
  put: <T = any>(endpoint: string, body?: Record<string, any>, options?: Omit<FetchOptions, 'method' | 'body' | 'api'>) =>
    fetchAPI<T>(endpoint, { ...options, method: 'PUT', body, api: 'tenant' }),
  patch: <T = any>(endpoint: string, body?: Record<string, any>, options?: Omit<FetchOptions, 'method' | 'body' | 'api'>) =>
    fetchAPI<T>(endpoint, { ...options, method: 'PATCH', body, api: 'tenant' }),
  delete: <T = any>(endpoint: string, options?: Omit<FetchOptions, 'method' | 'api'>) =>
    fetchAPI<T>(endpoint, { ...options, method: 'DELETE', api: 'tenant' }),
};
