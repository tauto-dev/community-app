/**
 * Email verification after register: password sign-in waits for the emailed code.
 */

import type { components } from '@/types/generated/root';

/** What `POST /api/v1/auth/register` returns: a code was emailed, or (community) a session / 2FA step. */
export type RegisterResponse =
  | components['schemas']['RegisterResponse']
  | components['schemas']['TokenResponse']
  | components['schemas']['PartialTokenResponse'];

/** Register signed the user straight in (community edition: no email step). */
export interface SignedIn {
  signed_in: true;
}

/**
 * A register, or a password login on an unconfirmed email: the API emailed a
 * code, and the form shows the code step instead of signing in.
 */
export interface EmailVerificationRequired {
  verify_email: true;
  email: string;
}

/** The API's error when a correct password meets an unconfirmed email. */
export const EMAIL_NOT_VERIFIED = 'email_not_verified';
