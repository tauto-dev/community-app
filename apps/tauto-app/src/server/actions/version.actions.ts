/**
 * Version-related server actions
 */

'use server';

import { revalidateTag } from '@/lib/cache/revalidate';
import { tenantApi } from '@/lib/api/fetcher';
import type { ActionResult, PaginationMeta } from '@/types/api.types';
import type { ResourceVersion } from '@/types/entities';
import { TENANT_API_ENDPOINTS } from '@/config/constants';
import { getSession } from '@/lib/auth/session';

interface VersionListResponse {
  versions: ResourceVersion[];
  total_count: number;
  current_revision: number | null;
  can_restore: boolean;
}

interface RestorePayload {
  revision: number;
  restored_from: number;
}

interface VersionDetailResponse {
  version: ResourceVersion;
}

/**
 * Fetch version history for a resource
 */
export async function fetchVersions(
  resourceType: string,
  name: string,
  namespace: string,
  page: number = 1,
  pageSize: number = 20,
): Promise<ActionResult<VersionListResponse>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const endpoint = `${TENANT_API_ENDPOINTS.versions(resourceType, name, namespace)}&page=${page}&page_size=${pageSize}`;
    const response = await tenantApi.get<ResourceVersion[] | { data?: ResourceVersion[]; meta?: { total_count?: number; current_revision?: number | null; can_restore?: boolean } }>(endpoint);
    const raw = response.res;
    const versions = Array.isArray(raw) ? raw : (raw?.data ?? []);
    const rawMeta = Array.isArray(raw) ? undefined : raw?.meta;
    const meta = response.meta as (PaginationMeta & { current_revision?: number | null; can_restore?: boolean }) | undefined;
    const totalCount = meta?.total_count ?? rawMeta?.total_count ?? versions.length;
    const currentRevision = meta?.current_revision ?? rawMeta?.current_revision ?? null;
    const canRestore = Boolean(meta?.can_restore ?? rawMeta?.can_restore ?? false);

    return {
      success: true,
      data: {
        versions,
        total_count: totalCount,
        current_revision: currentRevision,
        can_restore: canRestore,
      },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load version history. Please try again.';
    return {
      success: false,
      error: message.includes('NEXT_REDIRECT')
        ? 'Your session has expired. Reload the page to sign in again.'
        : message,
    };
  }
}

/**
 * Fetch full detail (including snapshot) for a specific revision.
 * Called lazily only when user requests compare/load actions.
 */
export async function fetchVersionDetail(
  resourceType: string,
  name: string,
  revision: number,
  namespace: string,
): Promise<ActionResult<VersionDetailResponse>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const endpoint = TENANT_API_ENDPOINTS.version(resourceType, name, revision, namespace);
    const response = await tenantApi.get<ResourceVersion>(endpoint);
    return {
      success: true,
      data: {
        version: response.res,
      },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load revision details. Please try again.';
    return {
      success: false,
      error: message.includes('NEXT_REDIRECT')
        ? 'Your session has expired. Reload the page to sign in again.'
        : message,
    };
  }
}

/**
 * Restore a resource to a specific revision
 */
export async function restoreVersion(
  resourceType: string,
  name: string,
  revision: number,
  namespace: string,
): Promise<ActionResult<RestorePayload>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const endpoint = TENANT_API_ENDPOINTS.versionRestore(resourceType, name, revision, namespace);
    const response = await tenantApi.post<RestorePayload>(endpoint);
    revalidateTag(resourceType);
    return {
      success: true,
      data: response.res,
      message: response.message,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not restore to this version. Please try again.';
    return {
      success: false,
      error: message.includes('NEXT_REDIRECT')
        ? 'Your session has expired. Reload the page to sign in again.'
        : message,
    };
  }
}
