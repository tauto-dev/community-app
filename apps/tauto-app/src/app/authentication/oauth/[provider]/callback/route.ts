/**
 * Social sign-in, step 2: the provider sends the browser back here.
 *
 * The state must be the one this browser started with (sealed cookie, single
 * use); the root API then exchanges the code (PKCE + OIDC nonce), finds or
 * creates the user and returns the login result. The API also opens its
 * server-side session (`session` cookie), forwarded here like the password
 * login does: token refresh and logout depend on it, tenant SSO's OIDC
 * refresh included. Same flow as the admin console.
 */

import { apiHeaders } from '@/lib/api/fetcher-http';
import { expiredCookie } from '@/lib/auth/expired-cookie';
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AUTH_POPUP_COOKIE } from '@tauto/ui/auth-popup';
import { config } from '@/config/app.config';
import { ROOT_API_ENDPOINTS } from '@/config/constants';
import { forwardBackendSessionCookie } from '@/lib/auth/cookies';
import { unsealOAuthFlow } from '@/lib/auth/oauth-flow';
import { OAUTH_EXPIRED, completeOAuthLogin, oauthLoginError } from '@/lib/auth/oauth-login';
import type { OAuthLoginResult } from '@/types/two-factor.types';

const FAILED = 'Authentication failed. Please try again.';
// Fixed texts only: the provider's error_description is attacker-controllable
// (a crafted callback link) and never reaches the login page.
const PROVIDER_ERRORS: Record<string, string> = {
  access_denied: 'You cancelled the sign-in or denied access. Please try again.',
  temporarily_unavailable: 'The authentication provider is temporarily unavailable. Please try again later.',
};

async function finish(provider: string, code: string, state: string) {
  const response = await fetch(`${config.api.rootURL}${ROOT_API_ENDPOINTS.OAUTH.FINISH(provider)}`, {
    method: 'POST',
    headers: await apiHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ code, state }),
    cache: 'no-store',
    signal: AbortSignal.timeout(config.api.timeout),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    return { ok: false as const, detail: typeof error?.detail === 'string' ? error.detail : FAILED };
  }
  const body = (await response.json()) as OAuthLoginResult;
  return { ok: true as const, body, cookie: response.headers.get('set-cookie') };
}

export async function GET(request: NextRequest, context: RouteContext<'/authentication/oauth/[provider]/callback'>): Promise<NextResponse> {
  const { provider } = await context.params;
  const query = request.nextUrl.searchParams;
  const jar = await cookies();
  const popup = jar.has(AUTH_POPUP_COOKIE);
  const flow = await unsealOAuthFlow(jar.get(config.auth.cookieNames.oauthFlow)?.value);
  jar.set(config.auth.cookieNames.oauthFlow, '', expiredCookie());

  const error = query.get('error');
  if (error) return oauthLoginError(popup, PROVIDER_ERRORS[error] ?? FAILED);

  const code = query.get('code');
  const state = query.get('state');
  if (!flow || flow.provider !== provider || !code || state !== flow.state) {
    return oauthLoginError(popup, OAUTH_EXPIRED);
  }

  let result: Awaited<ReturnType<typeof finish>>;
  try {
    result = await finish(provider, code, state);
  } catch {
    return oauthLoginError(popup, FAILED);
  }
  if (!result.ok) return oauthLoginError(popup, result.detail);

  await forwardBackendSessionCookie(result.cookie);
  return completeOAuthLogin(result.body, flow.next, popup);
}
