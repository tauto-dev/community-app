/**
 * Two-factor authentication types.
 */

import type { components } from '@/types/generated/root';

/** A social sign-in's result: a JWT, or a 2FA challenge. */
export type OAuthLoginResult = components['schemas']['OAuthLoginResponse'];

/** Where to send the browser for a social sign-in, and the state to check on return. */
export type OAuthStartResult = components['schemas']['OAuthStartResponse'];

/** A social sign-in in flight, sealed in the `oauth_flow` cookie (10 min). */
export interface OAuthFlow {
  state: string;
  provider: string;
  next: string;
}

/** A 2FA challenge parked in the encrypted `oauth_2fa` cookie between OAuth and the TOTP step. */
export interface OAuthTwoFactorChallenge {
  partial_token: string;
  username: string;
  redirect: string;
}

export type TwoFactorStatus = components['schemas']['TwoFactorStatusResponse'];

export type TotpSetupData = components['schemas']['TwoFactorSetupResponse'];

export type TotpEnableResponse = components['schemas']['TwoFactorEnableResponse'];

export type NamespaceSettings = components['schemas']['NamespaceSettingsResponse'];

/** Returned by login/OTP/OAuth when 2FA is required before full JWT is issued. */
export interface TwoFactorChallenge {
  requires_2fa?: true;
  requires_2fa_setup?: true;
  partial_token: string;
  username: string;
}
