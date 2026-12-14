/**
 * Dashboard statistics, execution metrics and insights types.
 */

import type { components } from '../generated/tenant';

type Tenant = components['schemas'];

/**
 * StatPoint Entity
 */
export type StatPoint = Tenant['DailyCompleted'];

/** Overview execution time; the metrics view adds its run_count. */
export type ExecutionTimeSummary = Tenant['ExecutionTime'] & { run_count?: number };

export type TenantStatistics = Tenant['StatisticsOut'];

/**
 * Filters for the daily run-trend chart.
 * Only affects the chart data — entity counts and status breakdown remain unfiltered.
 */
export interface StatisticsFilters {
  /** Start date inclusive (YYYY-MM-DD). */
  from_date?: string;
  /** End date inclusive (YYYY-MM-DD). */
  to_date?: string;
  /** Optional pagination for status runs endpoint. */
  page?: number;
  page_size?: number;
}

/** Run summary returned by GET /api/v1/statistics/runs (the dashboard drawer). */
export type RunSummary = Tenant['RunSummary'];

// ── Execution metrics types ─────────────────────────────────────

export type ExecutionTimeSeriesPoint = Tenant['MetricsPoint'];

export type ExecutionTopRun = Tenant['TopRun'];

export type ExecutionMetricsSummary = Tenant['MetricsSummary'];

export type ExecutionMetrics = Tenant['ExecutionMetricsResponse'];

export type RunDistributionItem = Tenant['DistributionItem'];

export type RunDistribution = Tenant['DataResponse_list_DistributionItem__'];

export interface ExecutionMetricsFilters {
  from_date?: string;
  to_date?: string;
  granularity?: 'daily' | 'weekly' | 'monthly';
  execution_target?: 'tauto' | 'customer';
  /** Only runs on this named external runner */
  runner?: string;
}

export interface RunDistributionFilters {
  from_date?: string;
  to_date?: string;
  group_by?: 'play' | 'status' | 'target' | 'user';
}

// ── Tenant Insights (admin analytics) ───────────────────────────
// Consolidated, frontend-only aggregation of data the Tenant API
// already returns. Surfaced in the workspace "Insights" section.

export interface InsightsFilters {
  from_date?: string;
  to_date?: string;
  granularity?: 'daily' | 'weekly' | 'monthly';
}

export type RunFlowLink = Tenant['FlowLink'];

export type RunFlow = Tenant['RunFlowResponse'];

export interface TenantInsights {
  /** Latency / volume summary + time-series + top runs. */
  execution: ExecutionMetrics | null;
  /** Run counts grouped by user (who drives automation). */
  byUser: RunDistributionItem[];
  /** Daily completed runs (succeed/failed) for the activity heatmap. */
  daily: StatPoint[];
  /** Slowest individual runs in the range, for the duration-outlier scatter. */
  topRuns: ExecutionTopRun[];
  /** Two-hop run flow (target → play → status) for the Sankey card. */
  runFlow: RunFlow | null;
}
