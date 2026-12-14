'use server';

import { rootApi } from '@/lib/api/fetcher';
import { APIError, ForbiddenError, NotFoundError } from '@/lib/api/errors';
import { getSession } from '@/lib/auth/session';
import { createServerLogger } from '@/lib/logger/server';

const logger = createServerLogger('password-reset-link.actions');

const GENERIC = 'Could not generate the link. Please try again.';

export type PasswordResetLinkResult =
  | { success: true; resetUrl: string; expiresAt: string }
  | { success: false; error: string };

/** The URL carries the secret: it is returned to the caller and never logged. */
function toMessage(error: unknown): string | null {
  if (error instanceof ForbiddenError) {
    if (error.message === 'cannot_reset_own_password') {
      return "You can't reset your own password here. Use Account settings.";
    }
    if (error.message === 'cannot_grant_target_roles') {
      return "You can't reset the password of a user with roles you can't grant.";
    }
    return "You don't have permission to reset passwords.";
  }
  if (error instanceof APIError && error.code === 409 && error.message === 'user_disabled') {
    return 'This account is disabled, so its password cannot be reset.';
  }
  if (error instanceof APIError && error.code === 429) return 'Too many attempts. Try again in a few minutes.';
  if (error instanceof NotFoundError) return 'User not found.';
  return null;
}

export async function createPasswordResetLinkAction(userId: number): Promise<PasswordResetLinkResult> {
  // A server action is a public endpoint: never build the path from an unchecked id.
  if (!Number.isInteger(userId) || userId <= 0) return { success: false, error: GENERIC };
  try {
    const session = await getSession();
    if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };

    // Throw instead of redirect: a 403 here is an inline error, not a lost session.
    const { res } = await rootApi.post<{ reset_url: string; expires_at: string }>(
      `/api/v1/users/${userId}/password-reset-link`,
      undefined,
      { throwOnForbidden: true, throwOnUnauthorized: true },
    );
    return { success: true, resetUrl: res.reset_url, expiresAt: res.expires_at };
  } catch (error) {
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) throw error;
    const mapped = toMessage(error);
    if (!mapped) {
      logger.warn({ code: error instanceof APIError ? error.code : undefined }, 'reset link failed');
    }
    return { success: false, error: mapped ?? GENERIC };
  }
}
