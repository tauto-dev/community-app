/**
 * Statistics server actions
 * Client-side refetching of filtered statistics and run lists
 */

'use server';

import {
  getTenantStatistics,
  getExecutionMetrics,
  getRunDistribution,
  getRunFlow,
} from '@/server/services/api.service';
import { getSSOStatus } from '@/edition';
import { getSession } from '@/lib/auth/session';
import type {
  TenantStatistics,
  StatisticsFilters,
  ExecutionMetrics,
  ExecutionMetricsFilters,
  RunDistribution,
  InsightsFilters,
  TenantInsights,
} from '@/types';
import {
  failedFetch,
  buildDrawerPayload,
  type DashboardDrawerCardType,
  type DashboardDrawerPayload,
} from './statistics.helpers';

export type { DashboardDrawerCardType, DashboardDrawerItem, DashboardDrawerPayload } from './statistics.helpers';


/**
 * Fetch filtered statistics for the daily run-trend chart.
 * Called from client components when users change the date range.
 * Filters are applied at the database level to avoid unnecessary data transfer.
 */
export async function fetchFilteredStatistics(
  namespace: string,
  filters: StatisticsFilters
): Promise<TenantStatistics | null> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) return null;

    const ssoStatus = await getSSOStatus(namespace);
    if (ssoStatus.sso_enforced && !ssoStatus.sso_verified) {
      return null;
    }

    return await getTenantStatistics(namespace, filters);
  } catch (error) {
    return failedFetch('fetchFilteredStatistics', error);
  }
}

/**
 * Fetch execution metrics with time-series data for the execution charts.
 */
export async function fetchExecutionMetrics(
  namespace: string,
  filters?: ExecutionMetricsFilters
): Promise<ExecutionMetrics | null> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) return null;

    const ssoStatus = await getSSOStatus(namespace);
    if (ssoStatus.sso_enforced && !ssoStatus.sso_verified) {
      return null;
    }

    return await getExecutionMetrics(namespace, filters);
  } catch (error) {
    return failedFetch('fetchExecutionMetrics', error);
  }
}

/**
 * Fetch run distribution grouped by a dimension.
 */
export async function fetchRunDistribution(
  namespace: string,
  groupBy: string,
  filters?: { from_date?: string; to_date?: string; runner?: string }
): Promise<RunDistribution | null> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) return null;

    const ssoStatus = await getSSOStatus(namespace);
    if (ssoStatus.sso_enforced && !ssoStatus.sso_verified) {
      return null;
    }

    const result = await getRunDistribution(namespace, groupBy, filters);
    // The fetcher auto-unwraps "data", so result may be the array directly
    if (Array.isArray(result)) {
      return { data: result };
    }
    return result ?? null;
  } catch (error) {
    return failedFetch('fetchRunDistribution', error);
  }
}

/**
 * Fetch a consolidated analytics payload for the workspace "Insights" section.
 * Aggregates execution metrics, run distribution by user, and tenant statistics
 * (status breakdown + daily completed runs) in parallel — one round-trip for the
 * whole section. Surfaces data the Tenant API already returns; no backend changes.
 */
export async function fetchTenantInsights(
  namespace: string,
  filters?: InsightsFilters
): Promise<TenantInsights | null> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) return null;

    const ssoStatus = await getSSOStatus(namespace);
    if (ssoStatus.sso_enforced && !ssoStatus.sso_verified) {
      return null;
    }

    const range = { from_date: filters?.from_date, to_date: filters?.to_date };
    const execFilters: ExecutionMetricsFilters = {
      ...range,
      granularity: filters?.granularity,
    };

    const [executionRes, byUserRes, statsRes, flowRes] = await Promise.allSettled([
      getExecutionMetrics(namespace, execFilters),
      getRunDistribution(namespace, 'user', range),
      getTenantStatistics(namespace, range),
      getRunFlow(namespace, range),
    ]);

    // One failed source fails the whole answer: turned into empty arrays, it
    // was shown as "no runs in the selected range".
    const rejected = [executionRes, byUserRes, statsRes, flowRes].find(
      (res) => res.status === 'rejected',
    );
    if (rejected) return failedFetch('fetchTenantInsights', rejected.reason);

    const execution = executionRes.status === 'fulfilled' ? executionRes.value ?? null : null;

    let byUser: RunDistribution['data'] = [];
    if (byUserRes.status === 'fulfilled') {
      const result = byUserRes.value;
      byUser = Array.isArray(result) ? result : result?.data ?? [];
    }

    const stats = statsRes.status === 'fulfilled' ? statsRes.value : undefined;

    return {
      execution,
      byUser,
      daily: stats?.runs?.dailyCompleted ?? [],
      topRuns: execution?.top_runs ?? [],
      runFlow: flowRes.status === 'fulfilled' ? flowRes.value ?? null : null,
    };
  } catch (error) {
    return failedFetch('fetchTenantInsights', error);
  }
}

/**
 * Fetch items for a dashboard drawer card.
 * Date range selection from the run-status chart is intentionally ignored here.
 */
export async function fetchDashboardDrawerItems(
  namespace: string,
  cardType: DashboardDrawerCardType,
): Promise<DashboardDrawerPayload> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return {
        title: 'Resources',
        emptyMessage: 'No items found.',
        listHref: `/core/${namespace}`,
        items: [],
      };
    }

    const ssoStatus = await getSSOStatus(namespace);
    if (ssoStatus.sso_enforced && !ssoStatus.sso_verified) {
      return {
        title: 'Resources',
        emptyMessage: 'Complete SSO verification to view statistics.',
        listHref: `/core/${namespace}`,
        items: [],
      };
    }

    return await buildDrawerPayload(namespace, cardType);
  } catch {
    return {
      title: 'Resources',
      emptyMessage: 'No items found.',
      listHref: `/core/${namespace}`,
      items: [],
    };
  }
}
