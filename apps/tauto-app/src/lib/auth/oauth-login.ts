/**
 * End of a social sign-in: turn the root API's login result into cookies and
 * a redirect, for the OAuth callback (authentication/oauth/[provider]/callback).
 *
 * In a popup sign-in every exit goes through the done route, which hands the
 * path to the opener tab (lib/auth/popup.ts).
 */

import { NextResponse } from 'next/server';
import { config } from '@/config/app.config';
import { isProduction } from '@/config/env';
import { getJwtLifetimeMs } from '@/lib/api/root-config';
import { popupDonePath } from '@/lib/auth/popup';
import { encryptToken } from '@/lib/auth/token-crypto';
import type { OAuthLoginResult, OAuthTwoFactorChallenge } from '@/types/two-factor.types';

export const OAUTH_EXPIRED = 'Sign-in expired. Please try again.';
const OAUTH_2FA_MAX_AGE_SECONDS = 5 * 60;
export const OAUTH_BASE_COOKIE = { path: '/', secure: isProduction, httpOnly: true, sameSite: 'lax' as const };

function oauthRedirect(path: string, popup: boolean): NextResponse {
  return NextResponse.redirect(new URL(popup ? popupDonePath(path) : path, config.app.url), { status: 303 });
}

/** Back to the login page, with `error` shown above the form. */
export function oauthLoginError(popup: boolean, error?: string): NextResponse {
  const path = error ? `/authentication/login?${new URLSearchParams({ oauth_error: error })}` : '/authentication/login';
  return oauthRedirect(path, popup);
}

/** `destination` must already be through sanitizePostLoginRedirect. */
export async function completeOAuthLogin(
  login: OAuthLoginResult,
  destination: string,
  popup: boolean,
): Promise<NextResponse> {
  const { cookieNames } = config.auth;

  if (login.requires_2fa_setup) {
    // Same destination as the password flow (LoginForm).
    return oauthRedirect('/core/account?tab=2fa', popup);
  }

  if (login.requires_2fa && login.partial_token) {
    // No JWT yet: park the challenge (encrypted, httpOnly, 5 min) for the
    // login page's TOTP step instead of putting the partial token in a URL.
    const challenge: OAuthTwoFactorChallenge = {
      partial_token: login.partial_token,
      username: login.username,
      redirect: destination,
    };
    const response = oauthRedirect('/authentication/login?oauth_2fa=1', popup);
    response.cookies.set(cookieNames.oauth2fa, await encryptToken(JSON.stringify(challenge)), {
      ...OAUTH_BASE_COOKIE,
      maxAge: OAUTH_2FA_MAX_AGE_SECONDS,
    });
    return response;
  }

  if (!login.jwt || !login.username) return oauthLoginError(popup, OAUTH_EXPIRED);

  const expMs = login.exp || Date.now() + (await getJwtLifetimeMs());
  const authCookieOptions = { ...OAUTH_BASE_COOKIE, expires: new Date(expMs) };

  const response = oauthRedirect(destination, popup);
  response.cookies.set(cookieNames.token, await encryptToken(login.jwt), authCookieOptions);
  response.cookies.set(cookieNames.expiration, expMs.toString(), authCookieOptions);
  response.cookies.set(cookieNames.username, login.username, { ...authCookieOptions, httpOnly: false });
  return response;
}
