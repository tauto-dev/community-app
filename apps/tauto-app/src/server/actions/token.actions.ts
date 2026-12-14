/**
 * API Token server actions
 * Handle token creation, update, and revocation
 */

'use server';

import { revalidateTag } from '@/lib/cache/revalidate';
import type { FormState } from '@/types/api.types';
import type { APITokenFormData, APITokenCreateResponse, GranularPermissions } from '@/types/api-token.types';
import { tokenApi } from '@/lib/api/token.api';
import { tokenCreateSchema } from '@/lib/validation/schemas';
import { getSession } from '@/lib/auth/session';

interface TokenPermissionsState {
  success: boolean;
  error: string | null;
  permissions?: GranularPermissions;
}

export async function getTokenPermissionsAction(
  namespaceId: number
): Promise<TokenPermissionsState> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await tokenApi.getPermissions(namespaceId);
    return { success: true, error: null, permissions: response.permissions };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not load token permissions.',
    };
  }
}


/**
 * Create a new API token
 */
export async function createTokenAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState & { token?: APITokenCreateResponse }> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    // Pre-process expires_in_days into a number for Zod
    const raw = Object.fromEntries(formData.entries()) as Record<string, unknown>;
    if (raw.expires_in_days) {
      raw.expires_in_days = parseInt(raw.expires_in_days as string, 10);
    } else {
      delete raw.expires_in_days;
    }

    const validation = tokenCreateSchema.safeParse(raw);

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of validation.error.issues) {
        const path = issue.path.join('.');
        if (path && !fieldErrors[path]) {
          fieldErrors[path] = issue.message;
        }
      }
      return {
        success: false,
        error: Object.values(fieldErrors)[0] || 'Some fields are invalid. Please review the form and try again.',
        fieldErrors,
      };
    }

    const { name, description, namespace_id, permissions: permissionsStr, expires_in_days } = validation.data;

    // Parse validated permissions JSON
    const permissions: GranularPermissions = JSON.parse(permissionsStr);

    const tokenData: APITokenFormData = {
      name: name.trim(),
      description: description?.trim() || undefined,
      namespace_id: parseInt(namespace_id, 10),
      permissions,
      expires_in_days,
    };

    const token = await tokenApi.create(tokenData);

    // Revalidate tokens cache
    revalidateTag('tokens');

    return {
      success: true,
      error: null,
      token,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not create the API token. Please check your inputs and try again.';
    return {
      success: false,
      error: message,
    };
  }
}


/**
 * Revoke/delete an API token
 */
export async function revokeTokenAction(tokenId: number): Promise<FormState> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    await tokenApi.revoke(tokenId);

    // Revalidate tokens cache
    revalidateTag('tokens');

    return {
      success: true,
      error: null,
      message: 'Token revoked successfully',
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not revoke the API token. Please try again.';
    return {
      success: false,
      error: message,
    };
  }
}
