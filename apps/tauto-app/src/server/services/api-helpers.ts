import type { PaginationMeta, QueryParams } from '@/types/api.types';

/** Typed result for list endpoints that also carry pagination metadata. */
export interface PagedResult<T> {
  items: T[];
  meta?: PaginationMeta;
}

/** Inline type for a user's namespace profile. */
export interface NamespaceProfile {
  id: number;
  name: string;
  roles: Array<{ name: string; endpoints: Record<string, string> }>;
}

// ── Helpers ────────────────────────────────────────────────────────

export function buildQueryString(params?: QueryParams): string {
  if (!params) return '';

  const entries = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => [k, String(v)]);

  if (entries.length === 0) return '';

  return '?' + new URLSearchParams(entries).toString();
}

export function appendQueryString(endpoint: string, queryString: string): string {
  if (!queryString) return endpoint;
  if (!queryString.startsWith('?')) return `${endpoint}${endpoint.includes('?') ? '&' : '?'}${queryString}`;
  if (endpoint.includes('?')) return `${endpoint}&${queryString.slice(1)}`;
  return `${endpoint}${queryString}`;
}
