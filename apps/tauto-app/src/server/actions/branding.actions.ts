/**
 * Workspace branding server actions: display name and logo (Root API).
 */

'use server';

import { revalidateTag } from '@/lib/cache/revalidate';
import { rootApi } from '@/lib/api/fetcher';
import { ROOT_API_ENDPOINTS } from '@/config/api-endpoints';
import { config } from '@/config/app.config';
import { getAuthToken, getSession } from '@/lib/auth/session';
import { API_CONFIG_TAG, brandingTag, checkLogoFile, DISPLAY_NAME_MAX } from '@/lib/branding';
import type { FormState } from '@/types/api.types';

export async function updateWorkspaceNameAction(
  namespace: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };

  const name = String(formData.get('display_name') ?? '').trim();
  if (name.length > DISPLAY_NAME_MAX) {
    return { success: false, error: `Workspace name must be at most ${DISPLAY_NAME_MAX} characters` };
  }
  try {
    // An empty value clears the name (the slug is shown again).
    await rootApi.patch(
      ROOT_API_ENDPOINTS.NAMESPACE_SETTINGS(namespace),
      { display_name: name },
      { json: true },
    );
    revalidateTag(brandingTag(namespace));
    revalidateTag(API_CONFIG_TAG);
    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Could not save the workspace name' };
  }
}

/** The Root API's error envelope, reduced to a message. */
async function apiMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    const msg = body?.error ?? body?.message ?? body?.detail;
    if (typeof msg === 'string' && msg) return msg;
  } catch {
    /* not JSON */
  }
  return fallback;
}

export async function uploadWorkspaceLogoAction(
  namespace: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) return { success: false, error: 'Choose an image first' };
  const hint = checkLogoFile(file);
  if (hint) return { success: false, error: hint };

  try {
    // Multipart: the shared fetcher only sends JSON or form-encoded bodies. A
    // Bearer credential is what the API's CSRF check accepts without a token.
    const body = new FormData();
    body.set('file', file);
    const res = await fetch(`${config.api.rootURL}${ROOT_API_ENDPOINTS.NAMESPACE_LOGO(namespace)}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${await getAuthToken()}` },
      body,
      cache: 'no-store',
    });
    if (!res.ok) return { success: false, error: await apiMessage(res, 'Could not upload the logo') };
    revalidateTag(brandingTag(namespace));
    revalidateTag(API_CONFIG_TAG);
    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Could not upload the logo' };
  }
}

export async function removeWorkspaceLogoAction(namespace: string): Promise<FormState> {
  const session = await getSession();
  if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };
  try {
    await rootApi.delete(ROOT_API_ENDPOINTS.NAMESPACE_LOGO(namespace));
    revalidateTag(brandingTag(namespace));
    revalidateTag(API_CONFIG_TAG);
    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Could not remove the logo' };
  }
}
