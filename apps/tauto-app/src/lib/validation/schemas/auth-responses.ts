/**
 * Shapes of the root API's sign-in answers, checked before they are used:
 * a cast would let a malformed body set an empty token cookie or redirect
 * a half-signed-in user. Mirrors api/shared/security/two_factor.py.
 */
import * as z from 'zod';

export const identifyResponse = z.object({
  exists: z.boolean(),
  has_password: z.boolean(),
  has_otp: z.boolean(),
  has_oauth: z.boolean(),
});

const partialTokenResponse = z.object({
  requires_2fa: z.literal(true).optional(),
  requires_2fa_setup: z.literal(true).optional(),
  partial_token: z.string().min(1),
  username: z.string(),
}).refine((r) => r.requires_2fa || r.requires_2fa_setup, 'a 2FA answer names its step');

const tokenResponse = z.object({
  data: z.string().min(1),
  username: z.string(),
  exp: z.number().optional(),
});

/** A password that matched: either a session, or a 2FA step first. */
export const loginResponse = z.union([partialTokenResponse, tokenResponse]);

/** Register: a code was emailed (cloud), or the account is signed in / sent to 2FA (community). */
export const registerResponse = z.union([
  z.object({
    message: z.string(),
    verification_required: z.boolean(),
  }),
  partialTokenResponse,
  tokenResponse,
]);

/** Thrown into the action's catch: the user sees this, never the parser's text. */
export const UNEXPECTED_ANSWER = 'The sign-in service sent an unexpected answer. Please try again.';
