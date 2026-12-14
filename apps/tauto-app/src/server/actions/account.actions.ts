/**
 * Account management server actions
 * Handle account deletion, password change, and email change
 */

'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidateTag } from '@/lib/cache/revalidate';
import { ROUTES, ROOT_API_ENDPOINTS } from '@/config/constants';
import { clearAuthCookies } from '@/lib/auth/cookies';
import { rootApi } from '@/lib/api/fetcher';
import { getSession } from '@/lib/auth/session';
import { changePasswordSchema, changeEmailSchema, setPasswordSchema } from '@/lib/validation/schemas';
import { validateFormData } from '@/lib/validation/schemas/resolver';
import type { ActionResult, FormState } from '@/types/api.types';

/** The API's machine-readable `detail` codes, as sentences. */
const API_ERRORS: Record<string, string> = {
  email_reserved_by_invitation: 'That address is reserved by a pending invitation.',
  password_required: 'Your account has no password; ask your administrator for a reset link.',
};

function apiError(err: unknown, fallback: string): string {
  const message = err instanceof Error ? err.message : '';
  return API_ERRORS[message] ?? (message || fallback);
}

/**
 * Delete the authenticated user's account.
 *
 * `password` is the community confirmation (the API checks it).
 * Calls the Root API DELETE /api/users/me which cascades to remove
 * namespace memberships, role associations, and invitations.
 * On success, clears local cookies and redirects to login.
 */
export async function deleteAccountAction(password?: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session.isAuthenticated) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Community confirms with the account password; cloud sends nothing.
    if (password === undefined) await rootApi.delete(ROOT_API_ENDPOINTS.USERS_ME);
    else await rootApi.delete(ROOT_API_ENDPOINTS.USERS_ME, { body: { password }, throwOnUnauthorized: true });

    // Clear all auth state
    await clearAuthCookies();
    try {
      const cookieStore = await cookies();
      cookieStore.delete('session');
    } catch {
      // ignore
    }
    revalidateTag('namespaces');
    revalidateTag('invitations');
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) {
      throw err;
    }
    return {
      success: false,
      error: apiError(err, 'Could not delete your account. You may still have active resources or admin roles.'),
    };
  }

  redirect(ROUTES.LOGIN);
}


// ---------------------------------------------------------------------------
// Password change — 2-step OTP flow
// ---------------------------------------------------------------------------

/**
 * Step 1: Validate current + new password, then trigger an OTP sent to the
 * user's current email address.
 */
export async function changePasswordRequestAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session.isAuthenticated) {
    return { success: false, error: 'Not authenticated' };
  }

  const validation = validateFormData(changePasswordSchema, formData);
  if (!validation.success) {
    return { success: false, error: validation.message, fieldErrors: validation.errors };
  }

  const { currentPassword, newPassword } = validation.data;

  try {
    await rootApi.post(ROOT_API_ENDPOINTS.USERS_ME_CHANGE_PASSWORD, {
      current_password: currentPassword,
      new_password: newPassword,
    });
    return { success: true, error: null };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) throw err;
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to initiate password change.',
    };
  }
}

/**
 * Step 2: Submit the OTP code to confirm and apply the password change.
 */
export async function changePasswordVerifyAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const code = formData.get('code')?.toString()?.trim() ?? '';
  if (!code) {
    return { success: false, error: 'Verification code is required' };
  }

  try {
    await rootApi.post(ROOT_API_ENDPOINTS.USERS_ME_CHANGE_PASSWORD_VERIFY, { code });
    return { success: true, error: null };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) throw err;
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Invalid or expired code.',
    };
  }
}


// ---------------------------------------------------------------------------
// Email change — 2-step OTP flow
// ---------------------------------------------------------------------------

/**
 * Step 1: Validate the new email address and trigger an OTP to it.
 */
export async function changeEmailRequestAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState<{ newEmail: string }>> {
  const session = await getSession();
  if (!session.isAuthenticated) {
    return { success: false, error: 'Not authenticated' };
  }

  const validation = validateFormData(changeEmailSchema, formData);
  if (!validation.success) {
    return { success: false, error: validation.message, fieldErrors: validation.errors };
  }

  const { newEmail } = validation.data;

  try {
    await rootApi.post(ROOT_API_ENDPOINTS.USERS_ME_CHANGE_EMAIL, { new_email: newEmail });
    return { success: true, error: null, data: { newEmail } };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) throw err;
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to initiate email change.',
    };
  }
}

/**
 * Step 2: Submit the OTP code sent to the new email address to confirm the change.
 */
export async function changeEmailVerifyAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const code = formData.get('code')?.toString()?.trim() ?? '';
  const newEmail = formData.get('new_email')?.toString()?.trim() ?? '';

  if (!code || !newEmail) {
    return { success: false, error: 'Code and email are required' };
  }

  try {
    await rootApi.post(ROOT_API_ENDPOINTS.USERS_ME_CHANGE_EMAIL_VERIFY, {
      code,
      new_email: newEmail,
    });
    return { success: true, error: null };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) throw err;
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Invalid or expired code.',
    };
  }
}


// ---------------------------------------------------------------------------
// Set password — 2-step OTP flow (for OAuth/passwordless users)
// ---------------------------------------------------------------------------

/**
 * Step 1: Validate the new password and trigger an OTP to the user's current
 * email. Intended for users who have no local password (OAuth accounts).
 */
export async function setPasswordRequestAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session.isAuthenticated) {
    return { success: false, error: 'Not authenticated' };
  }

  const validation = validateFormData(setPasswordSchema, formData);
  if (!validation.success) {
    return { success: false, error: validation.message, fieldErrors: validation.errors };
  }

  const { newPassword } = validation.data;

  try {
    await rootApi.post(ROOT_API_ENDPOINTS.USERS_ME_SET_PASSWORD, {
      new_password: newPassword,
    });
    return { success: true, error: null };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) throw err;
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to initiate password setup.',
    };
  }
}

/**
 * Step 2: Submit the OTP code to confirm and apply the new local password.
 */
export async function setPasswordVerifyAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const code = formData.get('code')?.toString()?.trim() ?? '';
  if (!code) {
    return { success: false, error: 'Verification code is required' };
  }

  try {
    await rootApi.post(ROOT_API_ENDPOINTS.USERS_ME_SET_PASSWORD_VERIFY, { code });
    return { success: true, error: null };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) throw err;
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Invalid or expired code.',
    };
  }
}


// ---------------------------------------------------------------------------
// Community edition: no email codes, the API applies the change at once
// ---------------------------------------------------------------------------

/** Change the password in one request (current + new password, TOTP code if enabled). */
export async function changePasswordNowAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session.isAuthenticated) {
    return { success: false, error: 'Not authenticated' };
  }

  const validation = validateFormData(changePasswordSchema, formData);
  if (!validation.success) {
    return { success: false, error: validation.message, fieldErrors: validation.errors };
  }

  const totpCode = formData.get('totpCode')?.toString().trim();
  try {
    await rootApi.post(
      ROOT_API_ENDPOINTS.USERS_ME_CHANGE_PASSWORD,
      {
        current_password: validation.data.currentPassword,
        new_password: validation.data.newPassword,
        ...(totpCode ? { totp_code: totpCode } : {}),
      },
      { throwOnUnauthorized: true },
    );
    return { success: true, error: null };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) throw err;
    return { success: false, error: apiError(err, 'Failed to change the password.') };
  }
}

/** Change the email in one request. The API ends every session, so the caller signs out after. */
export async function changeEmailNowAction(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session.isAuthenticated) {
    return { success: false, error: 'Not authenticated' };
  }

  const validation = validateFormData(changeEmailSchema, formData);
  const currentPassword = formData.get('currentPassword')?.toString() ?? '';
  if (!validation.success) {
    return { success: false, error: validation.message, fieldErrors: validation.errors };
  }
  if (!currentPassword) {
    return { success: false, error: 'Current password is required', fieldErrors: { currentPassword: 'Current password is required' } };
  }

  try {
    await rootApi.post(
      ROOT_API_ENDPOINTS.USERS_ME_CHANGE_EMAIL,
      { new_email: validation.data.newEmail, current_password: currentPassword },
      { throwOnUnauthorized: true },
    );
    return { success: true, error: null };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) throw err;
    return { success: false, error: apiError(err, 'Failed to change the email address.') };
  }
}
