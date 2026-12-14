/**
 * Kubernetes Cluster Configuration server actions
 *
 * Handles create/update, toggle, delete, and test-connection for a
 * namespace's named external runners (Kubernetes clusters) via the Tenant API.
 */

'use server';

import { revalidateTag } from '@/lib/cache/revalidate';
import { tenantApi } from '@/lib/api/fetcher';
import { redirect, RedirectType } from 'next/navigation';
import { ROUTES, TENANT_API_ENDPOINTS } from '@/config/constants';
import { getSession } from '@/lib/auth/session';
import type { FormState } from '@/types/api.types';
import type { KubernetesTestResult } from '@/types';

const K8S_CACHE_TAG = 'cluster';

/** Boolean field names in the K8s form */
const BOOL_FIELDS = new Set(['verify_ssl']);

/**
 * Convert K8s FormData to a properly-typed JSON object.
 * Boolean strings → booleans, empty strings omitted.
 */
function kubeFormDataToJSON(formData: FormData): Record<string, string | boolean | number | null> {
  const raw = Object.fromEntries(formData.entries()) as Record<string, string>;
  const result: Record<string, string | boolean | number | null> = {};

  for (const [key, value] of Object.entries(raw)) {
    if (key === 'max_concurrent_runs') {
      // Always sent: empty explicitly clears the cap (null = unlimited).
      result[key] = value === '' ? null : Number(value);
      continue;
    }
    if (value === '' || value === undefined) continue;

    if (BOOL_FIELDS.has(key)) {
      result[key] = value === 'true';
    } else {
      result[key] = value;
    }
  }

  return result;
}

/**
 * Create a runner, or update (and possibly rename) the runner named `runnerName`.
 */
export async function saveKubernetesCluster(
  prevState: FormState,
  formData: FormData,
  namespace: string,
  runnerName?: string,
): Promise<FormState> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const endpoint = runnerName
      ? TENANT_API_ENDPOINTS.runner(namespace, runnerName)
      : TENANT_API_ENDPOINTS.kubernetesCluster(namespace);
    const body = kubeFormDataToJSON(formData);

    const response = await tenantApi.post(endpoint, body, { json: true });

    if (response.error) {
      return { success: false, error: response.error, message: response.message };
    }

    revalidateTag(K8S_CACHE_TAG);

    // A rename makes the current route (?runner=<old name>) 404 as soon as this
    // action returns and Next refetches it — redirect from here instead of
    // racing that refetch (same as entity.actions). `replace` keeps the dead
    // old-name URL out of history.
    if (runnerName && typeof body.name === 'string' && body.name !== runnerName) {
      redirect(ROUTES.workspace(namespace), RedirectType.replace);
    }
    return { success: true, error: null };
  } catch (error) {
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) throw error;
    return { success: false, error: error instanceof Error ? error.message : 'Could not save the cluster configuration. Please check your inputs and try again.' };
  }
}

/**
 * Enable or disable a runner without deleting it. A disabled runner gets no
 * new runs; runs already on it finish there.
 */
export async function toggleKubernetesCluster(
  namespace: string,
  name: string,
  enabled: boolean,
): Promise<FormState> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const endpoint = TENANT_API_ENDPOINTS.runner(namespace, name);
    const response = await tenantApi.patch(endpoint, { enabled }, { json: true });

    if (response.error) {
      return { success: false, error: response.error, message: response.message };
    }

    revalidateTag(K8S_CACHE_TAG);
    return { success: true, error: null };
  } catch (error) {
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) throw error;
    return { success: false, error: error instanceof Error ? error.message : 'Could not toggle the cluster. Please try again.' };
  }
}

/**
 * Delete a runner. The API refuses (409) while runs are still active on it.
 */
export async function deleteKubernetesCluster(
  namespace: string,
  name: string,
): Promise<FormState> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await tenantApi.delete(TENANT_API_ENDPOINTS.runner(namespace, name));
    if (response.error) {
      return { success: false, error: response.error };
    }

    revalidateTag(K8S_CACHE_TAG);
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Could not remove the cluster configuration. Please try again.' };
  }
}

/**
 * Test a saved runner's connection, or the managed cluster's when no name is given.
 * Unsaved (ad-hoc) hosts are never tested — the API refuses them by policy.
 */
export async function testKubernetesConnection(
  namespace: string,
  name?: string,
): Promise<FormState<KubernetesTestResult>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const endpoint = name
      ? TENANT_API_ENDPOINTS.runnerTest(namespace, name)
      : TENANT_API_ENDPOINTS.kubernetesClusterTest(namespace);
    const response = await tenantApi.post<KubernetesTestResult>(endpoint, {}, { json: true });

    if (response.error) {
      return { success: false, error: response.error };
    }

    return { success: true, error: null, data: response.res };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Connection test failed. Check the API server URL and credentials.' };
  }
}
