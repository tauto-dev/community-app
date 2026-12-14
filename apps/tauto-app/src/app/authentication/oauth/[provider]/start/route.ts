/**
 * Social sign-in, step 1 (Google / GitHub / Microsoft): ask the root API for
 * the provider's URL, seal its state with the return path in an httpOnly
 * cookie, and send the browser to the provider. The provider comes back to
 * authentication/oauth/[provider]/callback. Same routes and flow as the admin console.
 */

import { NextRequest, NextResponse } from 'next/server';
import { AUTH_POPUP_COOKIE } from '@tauto/ui/auth-popup';
import { config } from '@/config/app.config';
import { ROOT_API_ENDPOINTS } from '@/config/constants';
import { rootApi } from '@/lib/api/fetcher';
import { OAUTH_FLOW_COOKIE, sealOAuthFlow } from '@/lib/auth/oauth-flow';
import { oauthLoginError } from '@/lib/auth/oauth-login';
import { sanitizePostLoginRedirect } from '@/lib/auth/redirect';
import type { OAuthStartResult } from '@/types/two-factor.types';

const PROVIDER_ID = /^[a-z]{1,32}$/;
const UNAVAILABLE = 'Sign-in with this provider is unavailable right now. Please try again.';

export async function GET(request: NextRequest, context: RouteContext<'/authentication/oauth/[provider]/start'>) {
  const { provider } = await context.params;
  const popup = request.cookies.has(AUTH_POPUP_COOKIE);
  // Goes into the API path: a provider id only, never `../` (decoded from `%2F`).
  if (!PROVIDER_ID.test(provider)) return oauthLoginError(popup, UNAVAILABLE);
  // `next` comes from a link anyone can craft: same allowlist as the password login.
  const next = sanitizePostLoginRedirect(request.nextUrl.searchParams.get('next') ?? undefined);

  let started: OAuthStartResult | undefined;
  try {
    started = (
      await rootApi.post<OAuthStartResult>(ROOT_API_ENDPOINTS.OAUTH.START(provider), undefined, {
        skipAuth: true,
        retries: 0,
      })
    ).res;
  } catch {
    started = undefined;
  }
  if (!started?.authorization_url || !started.state) return oauthLoginError(popup, UNAVAILABLE);

  const response = NextResponse.redirect(started.authorization_url);
  response.cookies.set(
    config.auth.cookieNames.oauthFlow,
    await sealOAuthFlow({ state: started.state, provider, next }),
    OAUTH_FLOW_COOKIE,
  );
  return response;
}
