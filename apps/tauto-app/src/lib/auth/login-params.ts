/**
 * What the login page and its intercepted modal derive from the query string.
 */
import { AUTH_REDIRECT_REASON } from '@/config/constants';
import { getAuthCookies } from '@/lib/auth/cookies';
import { getOAuthProviders } from '@/server/actions/oauth.actions';
import { getApiConfig } from '@/lib/api/root-config';
import { isCommunity } from '@/lib/edition';
import type { LoginSearchParams } from '@/types/login.types';

export async function resolveLoginParams({ oauth_error, provider, intent, reason }: LoginSearchParams) {
  const sessionExpired = reason === AUTH_REDIRECT_REASON.SESSION_EXPIRED;
  return {
    oauthError: oauth_error ? `${oauth_error}${provider ? ` (${provider})` : ''}` : undefined,
    intent: intent === 'register' ? ('register' as const) : ('login' as const),
    sessionExpired,
    passwordReset: reason === AUTH_REDIRECT_REASON.PASSWORD_RESET,
    // On a session-expiry redirect, the last-login-email cookie is preserved
    // (see clearAuthCookies) so the email step can be prefilled instead of retyped.
    prefillEmail: sessionExpired ? (await getAuthCookies()).lastLoginEmail : undefined,
  };
}

/** The LoginForm props shared by the login page and its intercepted modal. */
export async function resolveLoginFormProps(params: LoginSearchParams) {
  const [oauthProviders, apiConfig, resolved] = await Promise.all([
    getOAuthProviders(),
    getApiConfig(),
    resolveLoginParams(params),
  ]);
  const community = isCommunity(apiConfig);
  return {
    callbackUrl: params.callbackUrl,
    oauthProviders,
    ...resolved,
    isCommunity: community,
    // Only community gates sign-up; the SaaS always offers it.
    registrationOpen: !community || apiConfig.registration_open,
  };
}
