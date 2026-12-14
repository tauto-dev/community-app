/**
 * OAuth server actions
 * Handle root-level social login (Google, GitHub, Microsoft)
 */

'use server';

import { rootApi } from '@/lib/api/fetcher';
import { ROOT_API_ENDPOINTS } from '@/config/constants';

export interface OAuthProvider {
  id: string;
  name: string;
  provider_type: string;
}

/**
 * Fetch available root-level OAuth providers.
 * Called on the login page to determine which social buttons to show.
 */
export async function getOAuthProviders(): Promise<OAuthProvider[]> {
  try {
    const response = await rootApi.get<{ providers?: OAuthProvider[] }>(ROOT_API_ENDPOINTS.OAUTH.PROVIDERS, {
      skipAuth: true,
      // Not cached: the list follows the API's env, and a cached copy hides a
      // newly configured provider (or offers one that was removed).
      cache: 'no-store',
      // The login page waits on this: no buttons beats a slow page.
      retries: 0,
    });
    return response.res?.providers ?? [];
  } catch {
    // Also swallows the fetcher's redirects (e.g. 401 -> login): this runs on
    // the login page, so following one could loop.
    return [];
  }
}
