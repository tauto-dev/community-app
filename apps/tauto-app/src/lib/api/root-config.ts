/**
 * Cached fetch of public API configuration from the Root API.
 *
 * The Root API exposes GET /api/v1/config with non-sensitive server-side
 * values (e.g. JWT lifetime, validation constraints) so the frontend never
 * needs to duplicate or hard-code them. The response is cached for 1 hour
 * via Next.js fetch cache.
 *
 * Falls back to safe defaults if the API is unreachable, so the middleware
 * and server actions continue to function in degraded mode.
 */

import { env } from '@/config/env';
import { API_CONFIG_TAG } from '@/lib/branding';

interface ValidationConstraints {
  password_min_length: number;
  password_max_length: number;
  name_min_length: number;
  name_max_length: number;
  email_max_length: number;
}

export interface ApiPublicConfig {
  edition: 'cloud' | 'community';
  registration_open: boolean;
  jwt_expiration_minutes: number;
  token_refresh_buffer_minutes: number;
  billing_enabled: boolean;
  validation: ValidationConstraints;
  /** Community only: the instance's public display name and logo. */
  instance_name?: string | null;
  has_logo?: boolean;
  logo_version?: string | null;
}

const FALLBACK: ApiPublicConfig = {
  // Unreachable API: behave as the SaaS, the unchanged default.
  edition: 'cloud',
  registration_open: true,
  jwt_expiration_minutes: 180,
  token_refresh_buffer_minutes: 5,
  // Fail-safe: billing UI stays hidden when the API is unreachable.
  billing_enabled: false,
  validation: {
    password_min_length: 8,
    password_max_length: 128,
    name_min_length: 2,
    name_max_length: 64,
    email_max_length: 128,
  },
};

export async function getApiConfig(): Promise<ApiPublicConfig> {
  try {
    const res = await fetch(`${env.ROOT_API_URL}/api/v1/config`, {
      // Not a public route — authenticated with the internal shared secret.
      headers: { 'X-Internal-Secret': env.INTERNAL_SHARED_SECRET ?? '' },
      // At most once per hour, or when a branding change drops the tag.
      next: { revalidate: 3600, tags: [API_CONFIG_TAG] },
    });
    if (!res.ok) return FALLBACK;
    // Merge over defaults so an older API build (missing newer fields like
    // billing_pricing) degrades gracefully instead of yielding undefined.
    const json = (await res.json()) as Partial<ApiPublicConfig>;
    return { ...FALLBACK, ...json };
  } catch {
    return FALLBACK;
  }
}

/** Convenience helper — returns JWT lifetime in milliseconds. */
export async function getJwtLifetimeMs(): Promise<number> {
  const cfg = await getApiConfig();
  return cfg.jwt_expiration_minutes * 60 * 1000;
}
