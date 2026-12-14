'use client';

import dynamic from 'next/dynamic';
import { useCallback, useMemo, useState } from 'react';
import { Group, Select, Stack, Text, Skeleton } from '@mantine/core';
import dayjs from 'dayjs';
import ExecutionSummaryCards from '@/components/features/namespace/ExecutionSummaryCards';
import { MetricsRangeControls, type Granularity } from '@/components/features/namespace/statistics/MetricsRangeControls';
import type { ExecutionTimeSummary, ExecutionTimeSeriesPoint } from '@/types';
import { defaultRanges, type AnalyticsSeeds } from '@/lib/analytics/seed';

// Dynamic imports for heavy recharts library
const ExecutionTimeChart = dynamic(() => import('@/components/features/namespace/ExecutionTimeChart'), {
  ssr: false,
  loading: () => <Skeleton height={300} radius="md" />,
});

const RunDistributionPanel = dynamic(() => import('@/components/features/namespace/RunDistributionPanel'), {
  ssr: false,
  loading: () => <Skeleton height={300} radius="md" />,
});

interface MetricsSectionProps {
  namespace: string;
  seeds?: AnalyticsSeeds;
}

export function MetricsSection({ namespace, seeds }: MetricsSectionProps) {
  // From the server's "today" when seeded, so the first request matches the seed.
  const defaultRange = useCallback((): [Date, Date] => {
    const { from_date, to_date } = defaultRanges(seeds?.today ?? dayjs().format('YYYY-MM-DD')).lastThirtyDays;
    return [dayjs(from_date).toDate(), dayjs(to_date).toDate()];
  }, [seeds?.today]);

  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>(defaultRange);
  const [granularity, setGranularity] = useState<Granularity>('daily');
  const [activePreset, setActivePreset] = useState<string | null>('Last 30 days');
  const [executionTimeSummary, setExecutionTimeSummary] = useState<ExecutionTimeSummary | null>(null);
  const [executionSeries, setExecutionSeries] = useState<ExecutionTimeSeriesPoint[]>([]);
  const [runner, setRunner] = useState<string | null>(null);
  const [runnerOptions, setRunnerOptions] = useState<string[]>([]);

  const handleDateChange = useCallback(
    (value: [Date | null, Date | null], presetLabel?: string) => {
      setDateRange(value);
      setActivePreset(presetLabel ?? null);
    },
    []
  );

  const apiDateRange = useMemo(() => {
    const fmt = (d: Date) => dayjs(d).format('YYYY-MM-DD');
    return {
      from_date: dateRange[0] ? fmt(dateRange[0]) : undefined,
      to_date: dateRange[1] ? fmt(dateRange[1]) : undefined,
      runner: runner ?? undefined,
    };
  }, [dateRange, runner]);

  // Keep the selected runner listed even when the range has no runs on it.
  const runnerData = runner && !runnerOptions.includes(runner) ? [runner, ...runnerOptions] : runnerOptions;

  const handleSummaryChange = useCallback((summary: ExecutionTimeSummary | null) => {
    if (summary) {
      setExecutionTimeSummary({
        total_seconds: summary.total_seconds,
        tauto_seconds: summary.tauto_seconds,
        customer_seconds: summary.customer_seconds,
        average_seconds: summary.average_seconds,
        average_queue_seconds: summary.average_queue_seconds,
        run_count: summary.run_count,
      });
    } else {
      setExecutionTimeSummary(null);
    }
  }, []);

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
        <div>
          <Text size="sm" c="dimmed">Run execution timing, cost-relevant breakdowns, and distribution</Text>
        </div>

        <Group gap="sm" align="flex-end" wrap="wrap">
        {runnerData.length > 0 && (
          <Select
            size="xs"
            label="Runner"
            placeholder="All runners"
            aria-label="Filter metrics by runner"
            data={runnerData}
            value={runner}
            onChange={setRunner}
            clearable
            w={180}
          />
        )}
        <MetricsRangeControls
          value={dateRange}
          onChange={handleDateChange}
          activePreset={activePreset}
          granularity={granularity}
          onGranularityChange={setGranularity}
        />
        </Group>
      </Group>

      <ExecutionSummaryCards executionTime={executionTimeSummary} series={executionSeries} />

      <ExecutionTimeChart
        namespace={namespace}
        dateRange={apiDateRange}
        granularity={granularity}
        onSummaryChange={handleSummaryChange}
        onSeriesChange={setExecutionSeries}
        onRunnersChange={setRunnerOptions}
        seed={seeds?.metrics}
      />

      <RunDistributionPanel namespace={namespace} dateRange={apiDateRange} seed={seeds?.distribution} />
    </Stack>
  );
}
