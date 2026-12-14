/**
 * Run-related server actions
 */

'use server';

import { revalidateTag } from '@/lib/cache/revalidate';
import { tenantApi, rootApi } from '@/lib/api/fetcher';
import type { ActionResult } from '@/types/api.types';
import type { RunOverrides } from '@/types/entities/run.types';
import { ROOT_API_ENDPOINTS, TENANT_API_ENDPOINTS } from '@/config/constants';
import { getSession } from '@/lib/auth/session';

export type RunnableEntityGroup = 'plays';
export type CancelableEntityGroup = 'plays';
export type DeletableTenantEntityGroup = 'projects' | 'credentials' | 'hosts' | 'inventories' | 'plays' | 'runs' | 'roles' | 'users';
export type DeletableEntityGroup = DeletableTenantEntityGroup | 'invitations';

interface RunMutationPayload {
  run_name: string;
  status: string;
  already_terminal?: boolean;
}

// The builder already encodes the namespace in its query string, so the path
// is everything before the `?`; the suffix re-adds it, encoded the same way.
function getRunEndpoint(entityGroup: RunnableEntityGroup, entityName: string, namespace: string) {
  return `${TENANT_API_ENDPOINTS.entities(entityGroup, namespace).split('?')[0]}/${entityName}/run?namespace=${encodeURIComponent(namespace)}`;
}

function getCancelEndpoint(entityGroup: CancelableEntityGroup, playName: string, runName: string, namespace: string) {
  return `${TENANT_API_ENDPOINTS.entities(entityGroup, namespace).split('?')[0]}/${playName}/cancel/${runName}?namespace=${encodeURIComponent(namespace)}`;
}

function getStopEndpoint(runName: string, namespace: string) {
  return `${TENANT_API_ENDPOINTS.entities('runs', namespace).split('?')[0]}/${runName}/stop?namespace=${encodeURIComponent(namespace)}`;
}

function getRerunEndpoint(runName: string, namespace: string) {
  return `${TENANT_API_ENDPOINTS.entities('runs', namespace).split('?')[0]}/${runName}/rerun?namespace=${encodeURIComponent(namespace)}`;
}

function getDeleteEndpoint(entityGroup: DeletableEntityGroup, entityName: string, namespace: string) {
  if (entityGroup === 'invitations') {
    return `${ROOT_API_ENDPOINTS.INVITATIONS}/${entityName}`;
  }

  return `${TENANT_API_ENDPOINTS.entities(entityGroup, namespace).split('?')[0]}/${entityName}?namespace=${encodeURIComponent(namespace)}`;
}

/**
 * Run an entity (play/run)
 */
export async function runEntity(
  entityGroup: RunnableEntityGroup,
  entityName: string,
  namespace: string,
  overrides?: RunOverrides
): Promise<ActionResult<RunMutationPayload>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await tenantApi.post<RunMutationPayload>(
      getRunEndpoint(entityGroup, entityName, namespace),
      overrides,
      overrides ? { json: true } : undefined,
    );
    revalidateTag('runs');
    return { success: true, data: response.res, message: response.message };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not start the run. Check that the play and its resources are properly configured.',
    };
  }
}

/**
 * Re-run a past run using the resources it originally used.
 *
 * Unlike `runEntity('plays', ...)`, which always launches with the play's
 * current resources, this replays the original run's pinned inventory,
 * hosts, project and play settings. Credentials and the connected network
 * keep their original identity but are read at their current value.
 */
export async function rerunRun(
  runName: string,
  namespace: string,
  /** `limit`: rerun on these hosts only, e.g. the ones that failed */
  options?: { limit?: string }
): Promise<ActionResult<RunMutationPayload>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const endpoint = getRerunEndpoint(runName, namespace);
    const response = options?.limit
      ? await tenantApi.post<RunMutationPayload>(endpoint, { limit: options.limit }, { json: true })
      : await tenantApi.post<RunMutationPayload>(endpoint);
    revalidateTag('runs');
    return { success: true, data: response.res, message: response.message };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not re-run. The original run’s resources may no longer be available.',
    };
  }
}

/**
 * Cancel a run
 */
export async function cancelRun(
  entityGroup: CancelableEntityGroup,
  playName: string,
  runName: string,
  namespace: string
): Promise<ActionResult<RunMutationPayload>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await tenantApi.post<RunMutationPayload>(
      getCancelEndpoint(entityGroup, playName, runName, namespace),
    );
    revalidateTag('runs');
    return { success: true, data: response.res, message: response.message };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not cancel the run. It may have already finished.',
    };
  }
}

/**
 * Stop a run (uses the runs/{name}/stop endpoint)
 */
export async function stopRun(
  runName: string,
  namespace: string
): Promise<ActionResult<RunMutationPayload>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await tenantApi.post<RunMutationPayload>(
      getStopEndpoint(runName, namespace),
    );
    revalidateTag('runs');
    return { success: true, data: response.res, message: response.message };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not stop the run. It may have already finished.',
    };
  }
}

/**
 * Delete an entity
 */
export async function deleteEntityAction(
  entityGroup: DeletableEntityGroup,
  entityName: string,
  namespace: string
): Promise<ActionResult> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    if (entityGroup === 'invitations') {
      await rootApi.delete(getDeleteEndpoint(entityGroup, entityName, namespace));
      revalidateTag('invitations');
    } else {
      await tenantApi.delete(getDeleteEndpoint(entityGroup, entityName, namespace));
      revalidateTag(entityGroup);
    }

    // Removing a user from a namespace also revokes their namespace access,
    // so we must bust the namespace list cache.
    if (entityGroup === 'users') {
      revalidateTag('namespaces');
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not delete the resource. It may be in use or you may lack permission.',
    };
  }
}

/**
 * Join a namespace
 */
export async function joinNamespace(
  invitationToken: string
): Promise<ActionResult> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    await rootApi.post(`${ROOT_API_ENDPOINTS.INVITATIONS}/accept`, {
      token: invitationToken,
    });
    revalidateTag('namespaces');
    revalidateTag('invitations');
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not join the namespace. The invitation may have expired or already been used.',
    };
  }
}
