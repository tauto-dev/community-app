import { notFound } from 'next/navigation';
import { rootApi, tenantApi } from '@/lib/api/fetcher';
import { ROOT_API_ENDPOINTS, TENANT_API_ENDPOINTS } from '@/config/constants';
import type { QueryParams } from '@/types/api.types';
import { ForbiddenError, NotFoundError } from '@/lib/api/errors';
import { getApiConfig } from '@/lib/api/root-config';
import { isCommunity } from '@/lib/edition';
import type {
  Invitation, TenantStatistics, StatisticsFilters, RunSummary, SSOConnection,
  RunnersList, KubernetesCluster, ResourceVersion, ExecutionMetrics, ExecutionMetricsFilters,
  RunDistribution, RunFlow, DepartureCheck,
} from '@/types';
import { appendQueryString, buildQueryString, type NamespaceProfile, type PagedResult } from './api-helpers';

/** Fetch available role/permission blueprints (Tenant API). */
export async function getBlueprints(namespace: string): Promise<string[]> {
  const response = await tenantApi.get<string[]>(
    TENANT_API_ENDPOINTS.blueprints(namespace),
    { throwOnForbidden: true }
  );
  return response.res ?? [];
}

/** Fetch pending namespace invitations (Root API). */
export async function getPendingInvitations<T = Invitation>(
  namespace: string,
  params?: QueryParams
): Promise<PagedResult<T>> {
  const queryString = buildQueryString(params);
  const endpoint = appendQueryString(`${ROOT_API_ENDPOINTS.INVITATIONS}/${namespace}`, queryString);
  const response = await rootApi.get<T[]>(endpoint, { throwOnForbidden: true });
  return { items: response.res ?? [], meta: response.meta };
}

/**
 * Fetch tenant statistics for a namespace.
 * Throws ForbiddenError when the caller lacks the statistics:r permission.
 */
export async function getTenantStatistics(
  namespace: string,
  filters?: StatisticsFilters
): Promise<TenantStatistics> {
  const filterParams: Record<string, string> = {};
  if (filters?.from_date) filterParams.from_date = filters.from_date;
  if (filters?.to_date) filterParams.to_date = filters.to_date;
  const endpoint = TENANT_API_ENDPOINTS.statistics(
    namespace,
    Object.keys(filterParams).length ? filterParams : undefined
  );
  const response = await tenantApi.get<TenantStatistics>(endpoint, { throwOnForbidden: true });
  return response.res;
}

/** Fetch runs by status for the dashboard detail drawer (paginated). */
export async function getStatisticsRuns(
  namespace: string,
  status: string,
  filters?: StatisticsFilters
): Promise<PagedResult<RunSummary>> {
  const filterParams: Record<string, string> = {};
  if (filters?.from_date) filterParams.from_date = filters.from_date;
  if (filters?.to_date) filterParams.to_date = filters.to_date;
  if (filters?.page !== undefined) filterParams.page = String(filters.page);
  if (filters?.page_size !== undefined) filterParams.page_size = String(filters.page_size);
  const endpoint = TENANT_API_ENDPOINTS.statisticsRuns(
    namespace, status,
    Object.keys(filterParams).length ? filterParams : undefined
  );
  const response = await tenantApi.get<RunSummary[]>(endpoint, { throwOnForbidden: true });
  return { items: response.res ?? [], meta: response.meta };
}

/** Fetch execution metrics time-series data for execution charts. */
export async function getExecutionMetrics(
  namespace: string,
  filters?: ExecutionMetricsFilters
): Promise<ExecutionMetrics> {
  const filterParams: Record<string, string> = {};
  if (filters?.from_date) filterParams.from_date = filters.from_date;
  if (filters?.to_date) filterParams.to_date = filters.to_date;
  if (filters?.granularity) filterParams.granularity = filters.granularity;
  if (filters?.execution_target) filterParams.execution_target = filters.execution_target;
  if (filters?.runner) filterParams.runner = filters.runner;
  const endpoint = TENANT_API_ENDPOINTS.executionMetrics(
    namespace,
    Object.keys(filterParams).length ? filterParams : undefined
  );
  const response = await tenantApi.get<ExecutionMetrics>(endpoint, { throwOnForbidden: true });
  return response.res;
}

/** Fetch run distribution grouped by a dimension (play, status, target, user). */
export async function getRunDistribution(
  namespace: string,
  groupBy: string,
  filters?: { from_date?: string; to_date?: string; runner?: string }
): Promise<RunDistribution> {
  const filterParams: Record<string, string> = {};
  if (filters?.from_date) filterParams.from_date = filters.from_date;
  if (filters?.to_date) filterParams.to_date = filters.to_date;
  if (filters?.runner) filterParams.runner = filters.runner;
  const endpoint = TENANT_API_ENDPOINTS.runDistribution(
    namespace, groupBy,
    Object.keys(filterParams).length ? filterParams : undefined
  );
  const response = await tenantApi.get<RunDistribution>(endpoint, { throwOnForbidden: true });
  return response.res;
}

/**
 * Fetch the two-hop run flow (target → play → status) for the Sankey card.
 */
export async function getRunFlow(
  namespace: string,
  filters?: { from_date?: string; to_date?: string }
): Promise<RunFlow> {
  const filterParams: Record<string, string> = {};
  if (filters?.from_date) filterParams.from_date = filters.from_date;
  if (filters?.to_date) filterParams.to_date = filters.to_date;
  const endpoint = TENANT_API_ENDPOINTS.runFlow(
    namespace,
    Object.keys(filterParams).length ? filterParams : undefined
  );
  const response = await tenantApi.get<RunFlow>(endpoint, { throwOnForbidden: true });
  return response.res;
}

/**
 * Fetch current user's namespace profile (roles + endpoint permissions).
 * Triggers the not-found page on 404.
 */
export async function getMyNamespaceProfile(namespace: string): Promise<NamespaceProfile> {
  const endpoint = TENANT_API_ENDPOINTS.me(namespace);
  try {
    const response = await tenantApi.get<NamespaceProfile>(endpoint, { throwOnForbidden: true });
    return response.res;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

/**
 * Fetch a specific revision snapshot for a versioned resource.
 * Triggers the not-found page on 404.
 */
export async function getResourceVersion(
  resourceType: string,
  namespace: string,
  name: string,
  revision: number,
): Promise<ResourceVersion> {
  const endpoint = TENANT_API_ENDPOINTS.version(resourceType, name, revision, namespace);
  try {
    const response = await tenantApi.get<ResourceVersion>(endpoint, { throwOnForbidden: true });
    return response.res;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

/** Fetch all SSO connections for a namespace; [] in community, whose API has no such route. */
export async function getSSOConnections(namespace: string): Promise<SSOConnection[]> {
  if (isCommunity(await getApiConfig())) return [];
  const response = await tenantApi.get<SSOConnection[]>(
    TENANT_API_ENDPOINTS.ssoConnections(namespace),
    { throwOnForbidden: true }
  );
  return response.res ?? [];
}

/**
 * Fetch a single SSO connection by ID.
 * Triggers the not-found page on 404.
 */
export async function getSSOConnection(namespace: string, id: number): Promise<SSOConnection> {
  const endpoint = TENANT_API_ENDPOINTS.ssoConnection(namespace, id);
  try {
    const response = await tenantApi.get<SSOConnection>(endpoint, { throwOnForbidden: true });
    return response.res;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

/**
 * Fetch every external runner of a namespace, plus the app cluster runs fall back to.
 * Undefined in community, whose API has no such route.
 */
export async function getRunners(namespace: string): Promise<RunnersList | undefined> {
  if (isCommunity(await getApiConfig())) return undefined;
  const response = await tenantApi.get<RunnersList>(
    TENANT_API_ENDPOINTS.kubernetesCluster(namespace),
    { throwOnForbidden: true }
  );
  return response.res;
}

/**
 * Runner names found in run history — the runs page filter's options. Only
 * needs runs read access, and keeps renamed/deleted runners filterable.
 */
export async function getRunRunnerNames(namespace: string): Promise<string[]> {
  const response = await tenantApi.get<string[]>(TENANT_API_ENDPOINTS.runRunners(namespace), {
    throwOnForbidden: true,
  });
  return response.res ?? [];
}

/** Runner names a play can pin; [] when the user cannot read runners. */
export async function getRunnerNames(namespace: string): Promise<string[]> {
  try {
    return (await getRunners(namespace))?.runners.map((r) => r.name) ?? [];
  } catch (error) {
    if (error instanceof ForbiddenError) return [];
    throw error;
  }
}

/** Fetch one external runner by name; undefined when it does not exist. */
export async function getRunner(
  namespace: string,
  name: string
): Promise<KubernetesCluster | undefined> {
  try {
    const response = await tenantApi.get<KubernetesCluster>(
      TENANT_API_ENDPOINTS.runner(namespace, name),
      { throwOnForbidden: true }
    );
    return response.res;
  } catch (error) {
    if (error instanceof NotFoundError) return undefined;
    throw error;
  }
}

/**
 * Whether the signed-in user can leave *namespace*, and what leaving costs.
 *
 * Answered by the Root API rather than derived in the browser: the roles
 * listing does not expose `endpoints` and both member and role listings are
 * paginated, so the page cannot count role-management holders itself — and a
 * second implementation of a lockout rule would drift from the one enforced on
 * departure. Deliberately uncached; a stale answer here either disables a
 * button that should work or invites a refusal.
 */
export async function getDepartureCheck(namespace: string): Promise<DepartureCheck | null> {
  if (isCommunity(await getApiConfig())) return null; // the one workspace cannot be left
  try {
    const response = await rootApi.get<DepartureCheck>(
      `${ROOT_API_ENDPOINTS.NAMESPACES}/${namespace}/departure-check`
    );
    return response.res ?? null;
  } catch {
    // A pre-emptive hint is a courtesy, not a gate. If it cannot be fetched the
    // button stays enabled and the API's 423 remains the real enforcement.
    return null;
  }
}
