/**
 * Session status server actions
 *
 * Fetches combined app session + per-namespace SSO session data for display
 * on the account page.
 */

'use server';

import { getSession } from '@/lib/auth/session';
import { getNamespaces } from '@/server/services/api.service';
import { getSSOStatus } from '@/edition';
import type { SSOStatus } from '@/types/entities/sso.types';
import { env } from '@/config/env';

export interface AppSessionInfo {
  /** JWT expiry as a Unix timestamp in milliseconds. */
  expiresAt: number | undefined;
  username: string | undefined;
  isAuthenticated: boolean;
}

export interface NamespaceSSOSession {
  namespace: string;
  sso_enforced: boolean;
  sso_verified: boolean;
  /** ISO-8601 UTC expiry of the SSO verification key in Redis. */
  expires_at: string | null;
}

export interface SessionStatusResult {
  app: AppSessionInfo;
  ssoSessions: NamespaceSSOSession[];
  /** Minutes before JWT expiry at which the middleware will silently refresh the token. */
  refreshBufferMinutes: number;
}

/**
 * App session only — expiry, username, auth flag.
 *
 * Every field here comes from the JWT cookies via `getSession()`, so this makes
 * **zero API calls**. Split out from `getSessionStatus` because the app-wide
 * expiry watcher re-runs on every navigation and reads only these fields, while
 * `getSessionStatus` additionally fans out one uncached tenant SSO call *per
 * namespace* — which turned each in-app navigation into N backend requests.
 */
export async function getAppSession(): Promise<AppSessionInfo> {
  const session = await getSession();
  return {
    expiresAt: session.expiration,
    username: session.username,
    isAuthenticated: session.isAuthenticated,
  };
}

/**
 * Fetch the full session status for the current user.
 *
 * - App session: derived from JWT cookies (expiry, username)
 * - SSO sessions: one entry per namespace the user belongs to,
 *   showing whether SSO is enforced and whether they are currently verified.
 *   Only namespaces with SSO enforced are included to keep the list concise.
 */
export async function getSessionStatus(): Promise<SessionStatusResult> {
  const [app, namespaces] = await Promise.all([
    getAppSession(),
    getNamespaces(),
  ]);

  // Fetch SSO status for all namespaces in parallel; silently skip failures.
  const ssoResults = await Promise.allSettled(
    namespaces.map(async (ns): Promise<NamespaceSSOSession> => {
      const status: SSOStatus = await getSSOStatus(ns);
      return {
        namespace: ns,
        sso_enforced: status.sso_enforced,
        sso_verified: status.sso_verified,
        expires_at: status.expires_at ?? null,
      };
    })
  );

  // Only expose namespaces where SSO is actually enforced.
  const ssoSessions: NamespaceSSOSession[] = ssoResults.flatMap((r) =>
    r.status === 'fulfilled' && r.value.sso_enforced ? [r.value] : []
  );

  return { app, ssoSessions, refreshBufferMinutes: env.TOKEN_REFRESH_BUFFER_MINUTES };
}
