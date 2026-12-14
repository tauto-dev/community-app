/**
 * Statistics date utilities and data normalization
 */

import dayjs from 'dayjs';
import { BILLING_CURRENCY } from '@/config/constants';
import type { StatPoint, TenantStatistics } from '@/types';

/** Parse a date string to a numeric sort key */
export function parseDateToSortKey(value: string): number {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const t = Date.parse(`${value}T00:00:00Z`);
    return Number.isFinite(t) ? t : 0;
  }
  const t = Date.parse(value);
  return Number.isFinite(t) ? t : 0;
}

// Explicit locale + UTC: these labels are rendered on the server and again in
// the browser, so a runtime-resolved locale (undefined) mismatches on hydration.
const DATE_LABEL_FMT = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' });

/** Format an ISO date string to a short display label */
export function formatDateLabel(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const d = new Date(`${value}T00:00:00Z`);
    if (!Number.isNaN(d.getTime())) {
      return DATE_LABEL_FMT.format(d);
    }
  }
  return value;
}

/** Format an execution-metrics `period` string (daily/weekly/monthly bucket label) to a short display label */
export function formatPeriod(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
    const d = new Date(value.length > 10 ? value : `${value}T00:00:00Z`);
    if (!Number.isNaN(d.getTime())) {
      return DATE_LABEL_FMT.format(d);
    }
  }
  return value;
}

/** Format a Date to API-compatible YYYY-MM-DD string */
export function formatDateForApi(d: Date): string {
  return dayjs(d).format('YYYY-MM-DD');
}

/**
 * Default date range: the last 30 UTC days, which is what the page's server fetch
 * covers. The local day would differ between server and browser around midnight.
 */
export function defaultDateRange(): [Date, Date] {
  const today = dayjs(new Date().toISOString().slice(0, 10));
  return [today.subtract(30, 'day').toDate(), today.toDate()];
}

export interface DatePreset {
  label: string;
  value: [Date | null, Date | null];
}

/** Generate common date presets for date range pickers */
export function getDatePresets(): DatePreset[] {
  const today = dayjs();
  return [
    {
      label: 'Last 7 days',
      value: [today.subtract(7, 'day').toDate(), today.toDate()],
    },
    {
      label: 'Last 30 days',
      value: [today.subtract(30, 'day').toDate(), today.toDate()],
    },
    {
      label: 'Last month',
      value: [
        today.subtract(1, 'month').startOf('month').toDate(),
        today.subtract(1, 'month').endOf('month').toDate(),
      ],
    },
    {
      label: 'This year',
      value: [today.startOf('year').toDate(), today.toDate()],
    },
    {
      label: 'Lifetime',
      value: [null, null],
    },
  ];
}

export interface NormalizedStats {
  seriesData: StatPoint[];
  totals: { failed: number; succeed: number };
  completedRuns: number;
  counts: Record<string, number>;
  runStatus: Record<string, number>;
}

/** Normalize raw statistics into chart-ready data */
export function normalizeStats(stats?: TenantStatistics): NormalizedStats {
  const rawSeries: StatPoint[] = stats?.runs?.dailyCompleted ?? [];

  const seriesData: StatPoint[] = rawSeries
    .flatMap((p) => {
      const date = String(p.date);
      if (!date) return [];
      return [{
        date,
        failed: Number.isFinite(p.failed) ? p.failed : 0,
        succeed: Number.isFinite(p.succeed) ? p.succeed : 0,
      }];
    })
    .sort((a, b) => parseDateToSortKey(a.date) - parseDateToSortKey(b.date))
    .map((p) => ({ ...p, date: formatDateLabel(p.date) }));

  const totals = seriesData.reduce(
    (acc, cur) => {
      acc.failed += cur.failed;
      acc.succeed += cur.succeed;
      return acc;
    },
    { failed: 0, succeed: 0 }
  );

  const completedRuns = totals.failed + totals.succeed;
  const counts = stats?.counts ?? {
    projects: 0,
    credentials: 0,
    hosts: 0,
    inventories: 0,
    plays: 0,
    runs: 0,
    users: 0,
  };

  return {
    seriesData,
    totals,
    completedRuns,
    counts,
    runStatus: stats?.runs?.byStatus ?? {},
  };
}

/** Format cents as a localized currency string (e.g. "€1.23"). Shared by billing/insights cost displays. */
export function formatCurrencyCents(cents: number): string {
  return (cents / 100).toLocaleString('en-US', { style: 'currency', currency: BILLING_CURRENCY });
}

/**
 * Format an ISO invoice date to a display date. Fixed locale + UTC so the
 * server-rendered text matches the client's hydration pass regardless of the
 * viewer's locale/timezone — see the other `timeZone: 'UTC'` date formatters
 * across billing components.
 */
export function formatInvoiceDate(value: string | null): string {
  return value ? new Date(value).toLocaleDateString('en-US', { timeZone: 'UTC' }) : '—';
}

/**
 * Format a duration in seconds to a compact human label (e.g. "2h 5m").
 * Shared by execution/insights charts.
 */
/**
 * Y-axis width for a horizontal bar chart's category labels. Recharts defaults
 * to 60px and lets longer labels spill out of the card, so size the axis to the
 * longest label (~7px per char at the 12px tick font), capped so bars keep room.
 */
export function categoryAxisWidth(labels: string[], max = 170): number {
  const longest = Math.max(0, ...labels.map((l) => l.length));
  return Math.min(max, Math.max(60, longest * 7 + 12));
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0s';
  // Round the total once, up front — rounding `s` independently after the
  // modulo can carry a value like 119.6s into "1m 60s" instead of "2m".
  const total = Math.round(seconds);
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (d > 0) return h > 0 ? `${d}d ${h}h` : `${d}d`;
  if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`;
  if (m > 0) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  return `${s}s`;
}

/**
 * Chart color palette — resolved from design tokens so they stay in sync with
 * the app's color config (packages/ui colors.config.ts). Brand steps are CSS
 * variables (`brandVar`) so they follow the user's accent; SVG attributes
 * resolve var() in every modern browser.
 */
import { brandVar } from '@tauto/ui/tokens';
import { colors } from '@/config/app.config';

export const CHART_COLORS = {
  succeeded: colors.status.success,
  failed:    colors.status.error,
  running:   colors.status.running,
  pending:   colors.status.pending,
  cancelled: colors.status.cancelled,
  timeout:   colors.status.timeout,
  total:     brandVar(500),     // brand primary — overall aggregate
  cloud:     brandVar(600),     // brand pressed — cloud-compute dimension
  external:  colors.chart.external, // external runner — off the brand hue
  muted:     colors.neutral.light.textMuted,
} as const;

/**
 * Ordered categorical palette for identity coloring (e.g. Sankey play nodes).
 * Literal hex because SVG fills can't use CSS vars. Fixed order — assign by
 * entity, never cycle for >8 real series. CVD-validated for light surfaces.
 */
export const CHART_CATEGORICAL = colors.chart.categorical;
