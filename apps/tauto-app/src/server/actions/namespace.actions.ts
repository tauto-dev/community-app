/**
 * Namespace-related server actions
 */

'use server';

import { cache } from 'react';
import { redirect } from 'next/navigation';
import { revalidateTag } from '@/lib/cache/revalidate';
import { rootApi, tenantApi } from '@/lib/api/fetcher';
import { ROOT_API_ENDPOINTS, ROUTES, TENANT_API_ENDPOINTS } from '@/config/constants';
import { APIError } from '@/lib/api/errors';
import { getSession } from '@/lib/auth/session';
import type { ActionResult, FormState } from '@/types/api.types';
import type { NamespaceSettings } from '@/types/two-factor.types';
import type { components as RootComponents } from '@/types/generated/root';

type NamespaceCreated = RootComponents['schemas']['NamespaceCreatedResponse'];
import type { DepartureCheck } from '@/types';
import { initNamespaceBilling } from '@/edition/server';
import { getDepartureCheck } from '@/server/services/api.service';
import { namespaceCreateSchema } from '@/lib/validation/schemas';
import { validateFormData } from '@/lib/validation/schemas/resolver';

/**
 * Create namespace action (simple version for namespace creator form)
 */
export async function createNamespaceAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState<Partial<NamespaceCreated> & { redirectTo: string }>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const validation = validateFormData(namespaceCreateSchema, formData);

    if (!validation.success) {
      return {
        success: false,
        error: validation.message,
        fieldErrors: validation.errors,
      };
    }

    const { name } = validation.data;

    const response = await rootApi.post<NamespaceCreated>(
      ROOT_API_ENDPOINTS.NAMESPACES,
      { name },
    );
    
    if (response.error) {
      return {
        success: false,
        error: response.error,
        fieldErrors: {},
      };
    }
    
    // Revalidate namespaces cache
    revalidateTag('namespaces');

    let redirectTo = ROUTES.namespace(name);
    redirectTo = (await initNamespaceBilling(name)) ?? redirectTo;

    return {
      success: true,
      error: '',
      data: { ...(response.res ?? {}), redirectTo },
      fieldErrors: {},
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not create the namespace. The name may already be taken.',
    };
  }
}

/**
 * Delete a namespace (Root API)
 * Only users with admin role on the namespace can perform this action.
 */
export async function deleteNamespaceAction(
  namespaceName: string
): Promise<ActionResult> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    await rootApi.delete(`${ROOT_API_ENDPOINTS.NAMESPACES}/${namespaceName}`);

    revalidateTag('namespaces');

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not delete the namespace. You may need admin permissions.',
    };
  }
}


/**
 * Reopen a closed namespace from the single-use link in its closure email.
 *
 * The API answers 404 for both an unknown namespace and a wrong token, on
 * purpose — a probe must not be able to learn which namespaces are sitting in a
 * retention window. The copy below preserves that while still giving the person
 * holding a real link something they can act on.
 */
export async function restoreNamespaceAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const name = String(formData.get('name') ?? '');
  const token = String(formData.get('token') ?? '');

  if (!name || !token) {
    return {
      success: false,
      error: 'This link is incomplete. Open the most recent link from your closure email.',
    };
  }

  let redirectTo: string;
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await rootApi.post<RestoreNamespaceResponse>(
      `${ROOT_API_ENDPOINTS.NAMESPACES}/${name}/restore`,
      { token }
    );

    if (response.error) {
      return { success: false, error: response.error };
    }

    revalidateTag('namespaces');

    // A resumed trial needs nothing further; anything else has to sort billing
    // out before a job can run, so land on the billing dashboard, which handles
    // unconfigured and disabled accounts. The API deliberately sends no
    // destination — it used to return a Stripe *client secret* under
    // `checkout_url`, which this then handed to the router as if it were a path.
    redirectTo = response.res?.billing_action_required ? ROUTES.billing(name) : ROUTES.CORE;
  } catch (error) {
    return { success: false, error: restoreErrorMessage(error) };
  }

  // Navigate from the server so no success screen flashes before the reopened
  // workspace loads, and the back button doesn't land on this dead link.
  // `redirect` works by throwing, so it must sit outside the try/catch above.
  redirect(redirectTo);
}

interface RestoreNamespaceResponse {
  message?: string;
  name?: string;
  billing_action_required?: boolean;
}

/** Map the API's status codes onto something the recipient can act on. */
function restoreErrorMessage(error: unknown): string {
  const status = error instanceof APIError ? error.code : undefined;

  if (status === 403) {
    return 'This link was sent to a different account. Sign in as that address, then open the link again.';
  }
  if (status === 410) {
    return 'This link has expired and the workspace can no longer be reopened.';
  }
  if (status === 404) {
    return 'This link is no longer valid. It may already have been used, or the workspace may have been reopened another way.';
  }
  return error instanceof Error ? error.message : 'Could not reopen the workspace.';
}

/**
 * Whether the caller can leave, and what leaving costs (member and
 * administrator counts). Null when unknown; the leave call still enforces.
 */
export async function getDepartureCheckAction(namespaceName: string): Promise<DepartureCheck | null> {
  const session = await getSession();
  if (!session.isAuthenticated) return null;
  return getDepartureCheck(namespaceName);
}

/**
 * Leave a namespace (Root API) — revokes the calling user's own access.
 */
export async function leaveNamespaceAction(
  namespaceName: string
): Promise<ActionResult> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    await rootApi.post(`${ROOT_API_ENDPOINTS.NAMESPACES}/${namespaceName}/leave`, {});
    revalidateTag('namespaces');
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not leave the namespace.',
    };
  }
}

// ---------------------------------------------------------------------------
// Namespace security settings (require_2fa, etc.)
// Calls the tenant API  GET/PATCH /api/v1/security?namespace=<name>
// which is gated by the `security` IAM permission.
// ---------------------------------------------------------------------------

export const getNamespaceSettings = cache(async (namespace: string): Promise<NamespaceSettings | null> => {
  const session = await getSession();
  if (!session.isAuthenticated) return null;

  try {
    const res = await tenantApi.get<NamespaceSettings>(TENANT_API_ENDPOINTS.security(namespace));
    return res.res;
  } catch {
    return null;
  }
});

export async function updateNamespaceSettingsAction(
  namespace: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };

  const require2fa = formData.get('require_2fa') === 'true';

  try {
    await tenantApi.patch(TENANT_API_ENDPOINTS.security(namespace), { require_2fa: require2fa });
    return { success: true, error: null };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to update security settings',
    };
  }
}
