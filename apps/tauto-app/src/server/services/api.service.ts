/**
 * Server-side API service
 * Centralized data fetching for Server Components
 */

import { cache } from 'react';
import { isAccent } from '@tauto/ui/theme';
import type { Accent } from '@tauto/ui/tokens';
import { notFound } from 'next/navigation';
import { rootApi, tenantApi } from '@/lib/api/fetcher';
import { getAuthToken } from '@/lib/auth/session';
import { ROOT_API_ENDPOINTS, TENANT_API_ENDPOINTS } from '@/config/constants';
import type { PaginationMeta, QueryParams } from '@/types/api.types';
import { DEFAULT_RESOURCE_VIEW, isResourceView, type ResourceView } from '@/types/resource-view.types';
import { ForbiddenError, NotFoundError } from '@/lib/api/errors';
import { appendQueryString, buildQueryString, type NamespaceProfile, type PagedResult } from './api-helpers';
import type {
  ConnectedNetwork, Credential, Project, Host, HostFacts, HostFactChange, Play, Run, Inventory, IAMRole, NamespaceUser,
  TenantStatistics, Invitation, StatisticsFilters, RunSummary, SSOConnection,
  RunnersList, KubernetesCluster, ResourceVersion, ExecutionMetrics, ExecutionMetricsFilters,
  RunDistribution,
  RunFlow,
  DepartureCheck,
  Schedule,
  InventorySource,
  SyncedHost,
  CredentialType,
  NotificationTarget,
  AuditEvent,
  Webhook,
  Workflow,
  WorkflowRun,
} from '@/types';


// ── Factory functions ──────────────────────────────────────────────

/**
 * Factory for list fetchers (Tenant API).
 * Returns a typed PagedResult so callers receive items + pagination meta directly.
 * ForbiddenError and NotFoundError propagate to the caller.
 */
function createEntitiesFetcher<T>(entityType: string) {
  return async function (namespace: string, params?: QueryParams): Promise<PagedResult<T>> {
    const queryString = buildQueryString(params);
    const endpoint = appendQueryString(TENANT_API_ENDPOINTS.entities(entityType, namespace), queryString);
    const response = await tenantApi.get<T[]>(endpoint, { throwOnForbidden: true });
    return { items: response.res ?? [], meta: response.meta };
  };
}

/**
 * Factory for single-entity fetchers (Tenant API).
 * Returns T directly. Triggers the Next.js not-found page on 404.
 * ForbiddenError propagates to the caller.
 */
function createEntityFetcher<T>(entityType: string) {
  return async function (namespace: string, name: string): Promise<T> {
    const endpoint = TENANT_API_ENDPOINTS.entity(entityType, namespace, name);
    try {
      const response = await tenantApi.get<T>(endpoint, { throwOnForbidden: true });
      return response.res;
    } catch (error) {
      if (error instanceof NotFoundError) notFound();
      throw error;
    }
  };
}

// ── Cached root-API fetchers ───────────────────────────────────────

/**
 * Deduplicated per request with React's `cache`, not `unstable_cache`.
 *
 * `unstable_cache` here was per-Next-replica process memory: `updateTag` after a
 * mutation invalidated only the replica that served the Server Action, leaving
 * every other replica serving stale data until the TTL. It also took the JWT as
 * an argument, and Next folds arguments into the cache key, so the sliding-session
 * refresh in `proxy.ts` orphaned the whole entry set on every token rotation.
 *
 * React `cache` dedups within a single render pass and dies with the request, so
 * a layout and page asking the same question still pay one round-trip, with no
 * cross-request or cross-replica staleness to reason about.
 */
const getCachedNamespaces = cache(async (token: string): Promise<string[]> => {
  try {
    const response = await rootApi.get<string[]>(ROOT_API_ENDPOINTS.NAMESPACES, { token });
    return Array.isArray(response.res) ? response.res : [];
  } catch (error) {
    if (error instanceof NotFoundError) return [];
    throw error;
  }
});

export async function getNamespaces(): Promise<string[]> {
  const token = await getAuthToken();
  if (!token) return [];
  return getCachedNamespaces(token);
}

/**
 * A user's saved table columns, keyed by resource type (entityGroup).
 * A missing key means that table has no saved preference and shows every column.
 */
export type TableColumnPreferences = Record<string, string[]>;

interface UiPreferences {
  tableColumns?: TableColumnPreferences;
  accentTheme?: unknown;
  resourceView?: unknown;
  /** Outcomes of the user's own runs emailed to them (validated where read). */
  notifyMyRuns?: unknown;
}

interface UserMeResponse {
  ui_preferences?: UiPreferences;
}

/**
 * Fetch the current user's UI preferences (Root API), once per request.
 *
 * Failures resolve to an empty object rather than throwing: a missing preference
 * must degrade to the default ("show every column", default accent), never break
 * the page rendering it.
 */
const getCachedUiPreferences = cache(async (token: string): Promise<UiPreferences> => {
  try {
    const response = await rootApi.get<UserMeResponse>(ROOT_API_ENDPOINTS.USERS_ME, { token });
    return response.res?.ui_preferences ?? {};
  } catch {
    return {};
  }
});

/** The current user's saved table columns. */
export async function getUserPreferences(): Promise<TableColumnPreferences> {
  const token = await getAuthToken();
  if (!token) return {};
  return (await getCachedUiPreferences(token)).tableColumns ?? {};
}

/** The current user's saved accent theme, or null when none (or unknown) is saved. */
export async function getAccentPreference(): Promise<Accent | null> {
  const token = await getAuthToken();
  if (!token) return null;
  const { accentTheme } = await getCachedUiPreferences(token);
  return isAccent(accentTheme) ? accentTheme : null;
}

/** The view resources open in; the form when none (or an unknown value) is saved. */
export async function getResourceViewPreference(): Promise<ResourceView> {
  const token = await getAuthToken();
  if (!token) return DEFAULT_RESOURCE_VIEW;
  const { resourceView } = await getCachedUiPreferences(token);
  return isResourceView(resourceView) ? resourceView : DEFAULT_RESOURCE_VIEW;
}

export async function getInvitations(): Promise<Invitation[]> {
  const token = await getAuthToken();
  if (!token) return [];
  try {
    const response = await rootApi.get<Invitation[]>(ROOT_API_ENDPOINTS.INVITATIONS_PENDING, { token });
    return Array.isArray(response.res) ? response.res : [];
  } catch (error) {
    if (error instanceof NotFoundError) return [];
    throw error;
  }
}

// ── Generic fetchers (used by statistics.actions.ts for pagination) ──

/**
 * Generic list fetcher (Tenant API).
 * Prefer the typed named exports below — this is for dynamic entity types.
 */
export async function getEntities<T>(
  entityType: string,
  namespace: string,
  params?: QueryParams
): Promise<PagedResult<T>> {
  const queryString = buildQueryString(params);
  const endpoint = appendQueryString(TENANT_API_ENDPOINTS.entities(entityType, namespace), queryString);
  const response = await tenantApi.get<T[]>(endpoint, { throwOnForbidden: true });
  return { items: response.res ?? [], meta: response.meta };
}

// ── Typed list fetchers ────────────────────────────────────────────

/** Configured Ansible runner version labels; first entry is the default. */
export async function getAnsibleVersions(namespace: string): Promise<string[]> {
  const response = await tenantApi.get<string[]>(
    TENANT_API_ENDPOINTS.ansibleVersions(namespace),
    { throwOnForbidden: true }
  );
  return Array.isArray(response.res) ? response.res : [];
}

export const getProjects = createEntitiesFetcher<Project>('projects');
export const getConnectedNetworks = createEntitiesFetcher<ConnectedNetwork>('connected-networks');
export const getCredentials = createEntitiesFetcher<Credential>('credentials');
export const getHosts = createEntitiesFetcher<Host>('hosts');
export const getPlays = createEntitiesFetcher<Play>('plays');
export const getRuns = createEntitiesFetcher<Run>('runs');
export const getInventories = createEntitiesFetcher<Inventory>('inventories');
export const getRoles = createEntitiesFetcher<IAMRole>('roles');
export const getNamespaceUsers = createEntitiesFetcher<NamespaceUser>('users');

// ── Typed single-entity fetchers ───────────────────────────────────

export const getProject = createEntityFetcher<Project>('projects');
export const getConnectedNetwork = createEntityFetcher<ConnectedNetwork>('connected-networks');
export const getCredential = createEntityFetcher<Credential>('credentials');
export const getHost = createEntityFetcher<Host>('hosts');

/**
 * Latest gathered system facts for a host. Returns null (not 404) when no play
 * has gathered facts against it yet, so the UI can show a hint instead.
 */
export async function getHostFacts(
  namespace: string,
  name: string
): Promise<HostFacts | null> {
  try {
    const response = await tenantApi.get<HostFacts>(
      TENANT_API_ENDPOINTS.hostFacts(namespace, name),
      { throwOnForbidden: true }
    );
    return response.res;
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}
/** Newest fact changes of a host (first page); [] when none were gathered yet. */
export async function getHostFactHistory(
  namespace: string,
  name: string
): Promise<HostFactChange[]> {
  const response = await tenantApi.get<HostFactChange[]>(
    TENANT_API_ENDPOINTS.hostFactHistory(namespace, name),
    { throwOnForbidden: true }
  );
  return response.res ?? [];
}
export const getPlay = createEntityFetcher<Play>('plays');

/** Notification targets; null without `notifications:r` (the page shows why). */
export async function getNotificationTargets(namespace: string): Promise<NotificationTarget[] | null> {
  try {
    const response = await tenantApi.get<NotificationTarget[]>(
      TENANT_API_ENDPOINTS.notifications(namespace),
      { throwOnForbidden: true }
    );
    return response.res ?? [];
  } catch (error) {
    if (error instanceof ForbiddenError) return null;
    throw error;
  }
}

/** Audit log page; null without `security:r` (the page shows why). */
export async function getAuditEvents(
  namespace: string,
  params: QueryParams
): Promise<PagedResult<AuditEvent> | null> {
  try {
    const endpoint = appendQueryString(`/api/v1/audit?namespace=${namespace}`, buildQueryString(params));
    const response = await tenantApi.get<AuditEvent[]>(endpoint, { throwOnForbidden: true });
    return { items: response.res ?? [], meta: response.meta };
  } catch (error) {
    if (error instanceof ForbiddenError) return null;
    throw error;
  }
}

/** A play's or a workflow's schedules; [] when it has none or is gone. */
export async function getSchedules(
  namespace: string,
  target: { play?: string; workflow?: string }
): Promise<Schedule[]> {
  try {
    const response = await tenantApi.get<Schedule[]>(
      TENANT_API_ENDPOINTS.schedules(namespace, target),
      { throwOnForbidden: true }
    );
    return response.res ?? [];
  } catch (error) {
    if (error instanceof NotFoundError) return [];
    throw error;
  }
}
export const getRun = createEntityFetcher<Run>('runs');
export const getInventory = createEntityFetcher<Inventory>('inventories');
export const getRole = createEntityFetcher<IAMRole>('roles');
export const getNamespaceUser = createEntityFetcher<NamespaceUser>('users');


/** Vault credential names for the play form's picker; [] without credential read access. */
/** The inventory's cloud source, or null when it has none. */
export async function getInventorySource(
  namespace: string,
  inventory: string
): Promise<InventorySource | null> {
  try {
    const response = await tenantApi.get<InventorySource>(
      TENANT_API_ENDPOINTS.inventorySource(namespace, inventory),
      { throwOnForbidden: true }
    );
    return response.res ?? null;
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

/** Webhooks of a play or a workflow; [] without `plays:r`. */
export async function getWebhooks(
  namespace: string,
  target: { play?: string; workflow?: string }
): Promise<Webhook[]> {
  try {
    const response = await tenantApi.get<Webhook[]>(TENANT_API_ENDPOINTS.webhooks(namespace, target), {
      throwOnForbidden: true,
    });
    return response.res ?? [];
  } catch (error) {
    if (error instanceof ForbiddenError) return [];
    throw error;
  }
}

/** Workflows, a page at a time (the shared table); throws ForbiddenError without `workflows:r`. */
export const getWorkflows = createEntitiesFetcher<Workflow>('workflows');

export async function getWorkflow(namespace: string, name: string): Promise<Workflow> {
  try {
    const response = await tenantApi.get<Workflow>(TENANT_API_ENDPOINTS.workflow(namespace, name), {
      throwOnForbidden: true,
    });
    return response.res;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

export async function getWorkflowRun(namespace: string, name: string): Promise<WorkflowRun> {
  try {
    const response = await tenantApi.get<WorkflowRun>(
      TENANT_API_ENDPOINTS.workflowRun(namespace, name),
      { throwOnForbidden: true }
    );
    return response.res;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

/** First page of the hosts the source's last sync found. */
export async function getSyncedHosts(
  namespace: string,
  inventory: string
): Promise<{ hosts: SyncedHost[]; total: number }> {
  try {
    const response = await tenantApi.get<SyncedHost[]>(
      TENANT_API_ENDPOINTS.inventorySourceHosts(namespace, inventory, 1, 100)
    );
    return { hosts: response.res ?? [], total: response.meta?.total_count ?? 0 };
  } catch (error) {
    if (error instanceof NotFoundError) return { hosts: [], total: 0 };
    throw error;
  }
}

/** Names of credentials of the given types; [] without credential read access. */
export async function getCredentialNamesByType(
  namespace: string,
  types: CredentialType[]
): Promise<{ name: string; type: CredentialType }[]> {
  try {
    const pages = await Promise.all(
      types.map((type) => getCredentials(namespace, { type, page_size: 100 }))
    );
    return pages.flatMap(({ items }) => items.map((c) => ({ name: c.name, type: c.type })));
  } catch (error) {
    if (error instanceof ForbiddenError) return [];
    throw error;
  }
}

export async function getVaultCredentialNames(namespace: string): Promise<string[]> {
  try {
    const { items } = await getCredentials(namespace, { type: 'vault', page_size: 100 });
    return items.map((c) => c.name);
  } catch (error) {
    if (error instanceof ForbiddenError) return [];
    throw error;
  }
}


export * from './api-helpers';
export * from './api-specialized.service';
