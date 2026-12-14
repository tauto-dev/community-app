/**
 * First-load data for the analytics page, fetched by the server component in
 * parallel instead of by each section after hydration (client-invoked server
 * actions run one at a time, so four sections loaded as a waterfall).
 *
 * A seed is used only when the section's first request is exactly the one
 * the server made: both sides build the key from the same arguments and the
 * same "today", so a range picked later always fetches.
 */
import dayjs from 'dayjs';
import type {
  ExecutionMetrics,
  ExecutionMetricsFilters,
  InsightsFilters,
  RunDistribution,
  TenantInsights,
  TenantStatistics,
} from '@/types';

export interface Seed<T> {
  key: string;
  data: T;
}

export const seedKey = (...args: unknown[]) => JSON.stringify(args);

const fmt = (d: dayjs.Dayjs) => d.format('YYYY-MM-DD');

/** The default ranges, from the server's "today" ('YYYY-MM-DD'). */
export function defaultRanges(today: string) {
  const end = dayjs(today);
  return {
    lastThirtyDays: { from_date: fmt(end.subtract(30, 'day')), to_date: fmt(end) },
    thisYear: { from_date: fmt(end.startOf('year')), to_date: fmt(end) },
  };
}

/** Request arguments, shared by the page and the sections so their keys match. */
export const analyticsRequests = {
  ops: (range: { from_date?: string; to_date?: string }) => ({
    from_date: range.from_date,
    to_date: range.to_date,
  }),
  metrics: (
    granularity: NonNullable<ExecutionMetricsFilters['granularity']>,
    range: { from_date?: string; to_date?: string; runner?: string },
  ): ExecutionMetricsFilters => ({
    granularity,
    ...(range.from_date ? { from_date: range.from_date } : {}),
    ...(range.to_date ? { to_date: range.to_date } : {}),
    ...(range.runner ? { runner: range.runner } : {}),
  }),
  insights: (
    granularity: NonNullable<InsightsFilters['granularity']>,
    range: { from_date?: string; to_date?: string },
  ): InsightsFilters => ({
    from_date: range.from_date,
    to_date: range.to_date,
    granularity,
  }),
};

export interface AnalyticsSeeds {
  /** 'YYYY-MM-DD' on the server: the sections' default ranges end here. */
  today: string;
  ops?: Seed<TenantStatistics>;
  metrics?: Seed<ExecutionMetrics>;
  distribution?: Seed<RunDistribution>;
  insights?: Seed<TenantInsights>;
}

/**
 * The seed's data while requests still match it. The first different request
 * drops it for good, so returning to the default range later fetches fresh
 * data. Not dropped on a match: Strict Mode runs mount effects twice.
 */
export function takeSeed<T>(ref: { current: Seed<T> | undefined }, key: string): T | undefined {
  const seed = ref.current;
  if (seed && seed.key === key) return seed.data;
  ref.current = undefined;
  return undefined;
}
