/**
 * A social sign-in in flight: the root API's state and the return path,
 * encrypted in an httpOnly cookie between the start route and the callback.
 * The callback accepts only the state this browser started with, which is
 * what stops a login CSRF (someone else's code sent to this browser).
 */

import { z } from 'zod';
import { decryptToken, encryptToken } from '@/lib/auth/token-crypto';
import type { OAuthFlow } from '@/types/two-factor.types';
import { OAUTH_BASE_COOKIE } from './oauth-login';

/** Matches the root API's state lifetime (shared/security/oauth_flow.py). */
export const OAUTH_FLOW_MAX_AGE_SECONDS = 10 * 60;
/** Lax, not Strict: the browser comes back from the provider, another site. */
export const OAUTH_FLOW_COOKIE = { ...OAUTH_BASE_COOKIE, maxAge: OAUTH_FLOW_MAX_AGE_SECONDS };

const flowSchema = z.object({ state: z.string().min(1), provider: z.string().min(1), next: z.string() });

export async function sealOAuthFlow(flow: OAuthFlow): Promise<string> {
  return encryptToken(JSON.stringify(flow));
}

export async function unsealOAuthFlow(value: string | undefined): Promise<OAuthFlow | null> {
  const raw = await decryptToken(value);
  if (!raw) return null;
  try {
    const parsed = flowSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
