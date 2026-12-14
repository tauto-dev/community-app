import { getStatisticsRuns, getEntities } from '@/server/services/api.service';
import { getSSOStatus } from '@/edition';
import { createServerLogger } from '@/lib/logger/server';
import type { RunSummary, Run, PaginationMeta, Project, Credential, Host, Inventory, Play, NamespaceUser } from '@/types';

export type DashboardDrawerCardType =
  | 'succeeded-runs'
  | 'failed-runs'
  | 'runs'
  | 'projects'
  | 'credentials'
  | 'hosts'
  | 'inventories'
  | 'plays'
  | 'users';

export interface DashboardDrawerItem {
  id: string;
  name: string;
  subtitle?: string;
  href: string;
  status?: string;
}

export interface DashboardDrawerPayload {
  title: string;
  emptyMessage: string;
  listHref: string;
  items: DashboardDrawerItem[];
}

const logger = createServerLogger('statistics.actions');

/**
 * A failed analytics fetch answers null, which the UI shows as an error with a
 * retry. Logged here because nothing else records it; Next control-flow errors
 * (redirect, notFound) pass through.
 */
export function failedFetch(action: string, error: unknown): null {
  if (error instanceof Error && error.message.includes('NEXT_')) throw error;
  logger.warn({ err: error, action }, 'analytics fetch failed');
  return null;
}

export const DRAWER_PAGE_SIZE = 100;

function encodePathSegment(value: string): string {
  return encodeURIComponent(value);
}

export function mapRunSummaryItems(namespace: string, runs: RunSummary[]): DashboardDrawerItem[] {
  return runs.map((run) => ({
    id: String(run.id),
    name: run.name,
    subtitle: `${run.runnedBy} · ${new Date(run.runnedAt).toLocaleString()}`,
    href: `/core/${namespace}/runs/get/${encodePathSegment(run.name)}`,
    status: run.status,
  }));
}

export function mapRunItems(namespace: string, runs: Run[]): DashboardDrawerItem[] {
  return runs.map((run) => ({
    id: String(run.id),
    name: run.name,
    subtitle: `${run.status} · ${run.runnedBy} · ${new Date(run.runnedAt).toLocaleString()}`,
    href: `/core/${namespace}/runs/get/${encodePathSegment(run.name)}`,
    status: run.status,
  }));
}

export function mapNamedEntityItems<T extends { id: number; name: string }>(
  namespace: string,
  entityGroup: 'projects' | 'credentials' | 'hosts' | 'inventories' | 'plays' | 'users',
  entities: T[],
): DashboardDrawerItem[] {
  return entities.map((entity) => ({
    id: String(entity.id),
    name: entity.name,
    href: `/core/${namespace}/${entityGroup}/get/${encodePathSegment(entity.name)}`,
  }));
}

/**
 * Drain every page of a paginated endpoint.
 *
 * The page count is known once page 1 lands (total_count / page_size), so pages 2..N go out together
 * instead of one round-trip at a time — the same number of API calls, but one
 * round-trip of latency instead of N. Endpoints that omit pagination meta keep
 * the original probe-forward loop, since without a total there is nothing to
 * parallelise against.
 */
export async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<{ items: T[]; meta?: PaginationMeta }>,
): Promise<T[]> {
  const first = await fetchPage(1);
  // The API sends total_count/page_size, never a page count: derive it.
  const totalPages = first.meta
    ? Math.ceil(first.meta.total_count / Math.max(first.meta.page_size, 1))
    : undefined;

  if (totalPages == null) {
    const items = [...first.items];
    let lastCount = first.items.length;
    let page = 2;
    while (lastCount === DRAWER_PAGE_SIZE) {
      const next = await fetchPage(page);
      items.push(...next.items);
      lastCount = next.items.length;
      page += 1;
    }
    return items;
  }

  if (totalPages <= 1) return first.items;

  const rest = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, i) => fetchPage(i + 2)),
  );
  return [first.items, ...rest.map((r) => r.items)].flat();
}

export async function fetchAllStatisticsRunsByStatus(namespace: string, status: 'succeeded' | 'failed'): Promise<RunSummary[]> {
  const ssoStatus = await getSSOStatus(namespace);
  if (ssoStatus.sso_enforced && !ssoStatus.sso_verified) {
    return [];
  }

  return fetchAllPages<RunSummary>((page) =>
    getStatisticsRuns(namespace, status, { page, page_size: DRAWER_PAGE_SIZE }),
  );
}

export async function fetchAllEntities<T>(entityType: string, namespace: string): Promise<T[]> {
  return fetchAllPages<T>((page) =>
    getEntities<T>(entityType, namespace, { page, page_size: DRAWER_PAGE_SIZE }),
  );
}

/** Fetch and shape the drawer payload for one dashboard card (no auth/SSO checks). */
export async function buildDrawerPayload(namespace: string, cardType: DashboardDrawerCardType): Promise<DashboardDrawerPayload> {
  switch (cardType) {
    case 'succeeded-runs': {
      const runs = await fetchAllStatisticsRunsByStatus(namespace, 'succeeded');
      return {
        title: 'Succeeded Runs',
        emptyMessage: 'No succeeded runs found.',
        listHref: `/core/${namespace}/runs?status=succeeded`,
        items: mapRunSummaryItems(namespace, runs),
      };
    }
    case 'failed-runs': {
      const runs = await fetchAllStatisticsRunsByStatus(namespace, 'failed');
      return {
        title: 'Failed Runs',
        emptyMessage: 'No failed runs found.',
        listHref: `/core/${namespace}/runs?status=failed`,
        items: mapRunSummaryItems(namespace, runs),
      };
    }
    case 'runs': {
      const runs = await fetchAllEntities<Run>('runs', namespace);
      return {
        title: 'All Runs',
        emptyMessage: 'No runs found.',
        listHref: `/core/${namespace}/runs`,
        items: mapRunItems(namespace, runs),
      };
    }
    case 'projects': {
      const projects = await fetchAllEntities<Project>('projects', namespace);
      return {
        title: 'Projects',
        emptyMessage: 'No projects found.',
        listHref: `/core/${namespace}/projects`,
        items: mapNamedEntityItems(namespace, 'projects', projects),
      };
    }
    case 'credentials': {
      const credentials = await fetchAllEntities<Credential>('credentials', namespace);
      return {
        title: 'Credentials',
        emptyMessage: 'No credentials found.',
        listHref: `/core/${namespace}/credentials`,
        items: mapNamedEntityItems(namespace, 'credentials', credentials),
      };
    }
    case 'hosts': {
      const hosts = await fetchAllEntities<Host>('hosts', namespace);
      return {
        title: 'Hosts',
        emptyMessage: 'No hosts found.',
        listHref: `/core/${namespace}/hosts`,
        items: mapNamedEntityItems(namespace, 'hosts', hosts),
      };
    }
    case 'inventories': {
      const inventories = await fetchAllEntities<Inventory>('inventories', namespace);
      return {
        title: 'Inventories',
        emptyMessage: 'No inventories found.',
        listHref: `/core/${namespace}/inventories`,
        items: mapNamedEntityItems(namespace, 'inventories', inventories),
      };
    }
    case 'plays': {
      const plays = await fetchAllEntities<Play>('plays', namespace);
      return {
        title: 'Plays',
        emptyMessage: 'No plays found.',
        listHref: `/core/${namespace}/plays`,
        items: mapNamedEntityItems(namespace, 'plays', plays),
      };
    }
    case 'users': {
      const users = await fetchAllEntities<NamespaceUser>('users', namespace);
      return {
        title: 'Users',
        emptyMessage: 'No users found.',
        listHref: `/core/${namespace}/users`,
        items: mapNamedEntityItems(namespace, 'users', users),
      };
    }
    default:
      return {
        title: 'Resources',
        emptyMessage: 'No items found.',
        listHref: `/core/${namespace}`,
        items: [],
      };
  }
}
