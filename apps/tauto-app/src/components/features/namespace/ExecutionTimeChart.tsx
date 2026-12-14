"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  Group,
  Loader,
  Paper,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { HiOutlineClock } from "react-icons/hi";
import { fetchExecutionMetrics } from "@/server/actions/statistics.actions";
import { AnalyticsLoadError } from "@/components/features/namespace/analytics/AnalyticsLoadError";
import { AnalyticsEmpty } from "@/components/features/namespace/analytics/AnalyticsEmpty";
import type { ExecutionMetrics, ExecutionMetricsFilters, ExecutionMetricsSummary, ExecutionTimeSeriesPoint } from "@/types";
import { formatPeriodLabel } from "./executionTimeFormat";
import { ExecutionTimeAreaChart } from "./ExecutionTimeAreaChart";
import { analyticsRequests, seedKey, takeSeed, type Seed } from "@/lib/analytics/seed";

// ── Props ────────────────────────────────────────────────────────

type Granularity = 'daily' | 'weekly' | 'monthly';

interface Props {
  namespace: string;
  dateRange: { from_date?: string; to_date?: string; runner?: string };
  granularity: Granularity;
  onSummaryChange?: (summary: ExecutionMetricsSummary | null) => void;
  onSeriesChange?: (series: ExecutionTimeSeriesPoint[]) => void;
  /** Runner names with runs in the date range — the runner filter's options */
  onRunnersChange?: (runners: string[]) => void;
  /** The page's first-load answer, used while the request still matches it. */
  seed?: Seed<ExecutionMetrics>;
}

// ── Component ────────────────────────────────────────────────────

export default function ExecutionTimeChart({
  namespace,
  dateRange,
  granularity,
  onSummaryChange,
  onSeriesChange,
  onRunnersChange,
  seed,
}: Props) {
  const seedRef = useRef(seed);
  const [metrics, setMetrics] = useState<ExecutionMetrics | null>(seed?.data ?? null);
  const [loaded, setLoaded] = useState(Boolean(seed));
  // A null answer is a failed fetch, never "no data"; `attempt` re-runs it.
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [isPending, startTransition] = useTransition();
  const onSummaryChangeRef = useRef(onSummaryChange);
  const onSeriesChangeRef = useRef(onSeriesChange);
  const onRunnersChangeRef = useRef(onRunnersChange);
  useEffect(() => {
    onSummaryChangeRef.current = onSummaryChange;
    onSeriesChangeRef.current = onSeriesChange;
    onRunnersChangeRef.current = onRunnersChange;
  }, [onSummaryChange, onSeriesChange, onRunnersChange]);

  const chartData = useMemo(() => {
    if (!metrics?.time_series) return [];
    return metrics.time_series.map((point) => ({
      ...point,
      label: formatPeriodLabel(point.period),
      cloud_seconds: point.tauto_seconds,
      external_seconds: point.customer_seconds,
    }));
  }, [metrics]);
  // Empty only once a fetch has really answered — never under the loader.
  const showEmpty = loaded && !isPending && !failed && chartData.length === 0;

  useEffect(() => {
    let cancelled = false;
    const apply = (result: ExecutionMetrics | null) => {
      setMetrics(result);
      setFailed(result === null);
      setLoaded(true);
      onSummaryChangeRef.current?.(result?.summary ?? null);
      onSeriesChangeRef.current?.(result?.time_series ?? []);
      if (result) onRunnersChangeRef.current?.(result.runners);
    };
    const filters: ExecutionMetricsFilters = analyticsRequests.metrics(granularity, {
      from_date: dateRange.from_date,
      to_date: dateRange.to_date,
      runner: dateRange.runner,
    });
    const seeded = takeSeed(seedRef, seedKey(namespace, filters));
    if (seeded) {
      apply(seeded);
      return;
    }
    startTransition(async () => {
      const result = await fetchExecutionMetrics(namespace, filters).catch(() => null);
      if (!cancelled) apply(result);
    });
    return () => { cancelled = true; };
  }, [namespace, dateRange.from_date, dateRange.to_date, dateRange.runner, granularity, attempt]);

  return (
    <Paper
      p="md"
      radius="lg"
      withBorder
      shadow="sm"
      className="relative bg-surface border-line"
      style={{ minHeight: 390 }}
    >
      <Group gap="sm" mb="sm" wrap="nowrap">
        <ThemeIcon size={28} radius="md" variant="light" color="violet">
          <HiOutlineClock size={16} />
        </ThemeIcon>
        <Text fw={600} size="sm" className="text-content-primary">
          Execution Time
        </Text>
      </Group>

      {(isPending || !loaded) && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--bg-surface)_60%,transparent)]">
          <Loader size="md" color="violet" type="dots" />
        </div>
      )}

      {failed && !isPending ? (
        <AnalyticsLoadError onRetry={() => setAttempt((n) => n + 1)} />
      ) : showEmpty ? (
        <AnalyticsEmpty
          icon={<HiOutlineClock size={48} />}
          color="violet"
          filtered={Boolean(dateRange.from_date || dateRange.to_date)}
          filteredHint="Try adjusting the date range or granularity to see results."
          emptyHint="Execution time data will appear here once runs are collected for this namespace."
        />
      ) : chartData.length > 0 && (
        <ExecutionTimeAreaChart chartData={chartData} />
      )}
    </Paper>
  );
}
