import { config } from '@/config/app.config';
import type { HTTPMethod } from '@/types/api.types';

export type APITarget = 'root' | 'tenant';

/** HTTP methods that require CSRF protection */
export const CSRF_PROTECTED_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export interface FetchOptions extends Omit<RequestInit, 'method' | 'body'> {
  method?: HTTPMethod;
  body?: Record<string, any> | FormData;
  token?: string;
  skipAuth?: boolean;
  skipCsrf?: boolean;
  retries?: number;
  /** Per-attempt deadline in milliseconds (combined with any caller signal). */
  timeoutMs?: number;
  /** Which API to target: 'root' (auth/users/namespaces) or 'tenant' (namespace resources) */
  api?: APITarget;
  /** Absolute base URL of an API that has no `api` target (the SaaS billing service). Wins over `api`. */
  baseURL?: string;
  /** Send body as JSON instead of x-www-form-urlencoded */
  json?: boolean;
  /**
   * When true, a 403 Forbidden response throws a ForbiddenError instead of
   * redirecting to the access-denied page.  Use this in server components that
   * want to handle missing permissions gracefully (e.g. the workspace page).
   */
  throwOnForbidden?: boolean;
  /**
   * When true, a 401 throws an APIError instead of clearing the session and
   * redirecting to login. For re-authentication prompts ("current password is
   * incorrect") where a 401 does not mean the session expired.
   */
  throwOnUnauthorized?: boolean;
}

/**
 * Get the base URL for the specified API
 */
export function getBaseURL(api: APITarget): string {
  if (api === 'tenant') return config.api.tenantURL;
  return config.api.rootURL;
}

