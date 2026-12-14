"use server";

import { revalidateTag } from '@/lib/cache/revalidate';
import { rootApi } from '@/lib/api/fetcher';
import { ROOT_API_ENDPOINTS } from '@/config/constants';
import { getSession } from '@/lib/auth/session';

export interface InvitationActionResult {
  success: boolean;
  error: string;
  /** Community only: the link to hand to the invitee. A secret: never log it. */
  inviteUrl?: string;
}

export async function createInvitationAction(
  formData: FormData,
  namespace: string
): Promise<InvitationActionResult> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const invitedName = String(formData.get('identifier') ?? '').trim();
    if (!invitedName) {
      return {
        success: false,
        error: 'Username or email is required',
      };
    }

    const rawRoles = String(formData.get('roles') ?? '[]');
    let roles: string[] = [];
    try {
      const parsed = JSON.parse(rawRoles);
      roles = Array.isArray(parsed)
        ? parsed.filter((role): role is string => typeof role === 'string' && role.trim().length > 0)
        : [];
    } catch {
      roles = [];
    }

    const payload = new FormData();
    payload.append('namespace', namespace);
    payload.append('invited_name', invitedName);
    for (const role of roles) {
      payload.append('roles', role);
    }

    const response = await rootApi.post(ROOT_API_ENDPOINTS.INVITATIONS, payload);

    if (response?.error) {
      return {
        success: false,
        error: String(response.error),
      };
    }

    revalidateTag('invitations');
    const inviteUrl = response?.res?.invite_url;
    return { success: true, error: '', ...(inviteUrl ? { inviteUrl } : {}) };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
