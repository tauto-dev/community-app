'use client';

import { useMemo, type ReactNode } from 'react';
import { CompositeChart, getFilteredChartTooltipPayload } from '@mantine/charts';
import { Group, Paper, Stack, Text } from '@mantine/core';
import { HiOutlinePresentationChartLine } from 'react-icons/hi2';
import { InsightCard } from './InsightCard';
import {
  CHART_COLORS,
  formatDuration,
  formatPeriod,
} from '@/components/features/namespace/statistics/utils';
import type { ExecutionMetricsSummary, ExecutionTimeSeriesPoint } from '@/types';

interface ExecutionTrendCompositeProps {
  series: ExecutionTimeSeriesPoint[];
  /** Range-wide average, independent of the selected granularity — shown as a
   * stable reference next to the per-period line, which shifts by design when
   * the run mix inside each bucket changes. */
  summary: ExecutionMetricsSummary | null;
}

const numberFmt = new Intl.NumberFormat('en-US');

// Runs (a count) and avg duration (a duration) need different formatting, so
// this drives both the chart `series` labels/colors and the tooltip below —
// Mantine's built-in <ChartTooltip> reads its value straight off the
// underlying data row (bypassing any per-item `value` override), and its
// `valueFormatter` is a single function shared by every series, so neither
// can apply formatDuration to just one line. A small custom tooltip sidesteps
// both limitations.
const SERIES_META = {
  runs: { label: 'Runs', color: CHART_COLORS.total, format: (v: number) => numberFmt.format(v) },
  avgSeconds: { label: 'Avg duration / period', color: CHART_COLORS.external, format: formatDuration },
} as const;

function ExecutionTrendTooltip({
  label,
  payload,
}: {
  label?: ReactNode;
  payload?: readonly Record<string, any>[];
}) {
  const filtered = getFilteredChartTooltipPayload(payload ?? []);
  if (filtered.length === 0) return null;

  return (
    <Paper withBorder shadow="md" radius="md" p="xs">
      {label != null && (
        <Text size="xs" fw={600} mb={4}>
          {label}
        </Text>
      )}
      <Stack gap={4}>
        {filtered.map((item) => {
          const meta = SERIES_META[item.name as keyof typeof SERIES_META];
          if (!meta) return null;
          const rawValue = (item.payload?.[item.name] ?? item.value) as number;
          return (
            <Group key={item.name} gap="md" justify="space-between" wrap="nowrap">
              <Group gap={6} wrap="nowrap">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                <Text size="xs" c="dimmed">
                  {meta.label}
                </Text>
              </Group>
              <Text size="xs" fw={600} className="tabular-nums">
                {meta.format(rawValue)}
              </Text>
            </Group>
          );
        })}
      </Stack>
    </Paper>
  );
}

export function ExecutionTrendComposite({ series, summary }: ExecutionTrendCompositeProps) {
  const data = useMemo(
    () =>
      series.map((p) => ({
        period: formatPeriod(p.period),
        runs: p.run_count,
        // duration_run_count, not run_count — see ExecutionTimeSeriesPoint's
        // doc comment. run_count includes runs with no duration yet.
        avgSeconds: p.duration_run_count > 0 ? p.total_seconds / p.duration_run_count : 0,
      })),
    [series]
  );

  const overallAverage = summary?.average_seconds ?? null;

  return (
    <InsightCard
      title="Volume & performance trend"
      description="Run volume (bars) against average duration per period (line) — the per-period figure shifts with the run mix in each bucket, so it will differ from the overall average shown at right."
      icon={<HiOutlinePresentationChartLine size={18} />}
      isEmpty={data.length === 0}
      emptyMessage="No execution data for the selected range."
      headerRight={
        overallAverage !== null && (summary?.run_count ?? 0) > 0 ? (
          <Text size="xs" c="dimmed" fw={500}>
            Overall avg: {formatDuration(overallAverage)}
          </Text>
        ) : null
      }
    >
      <CompositeChart
        h={260}
        data={data}
        dataKey="period"
        withLegend
        withRightYAxis
        yAxisLabel="Runs"
        rightYAxisLabel="Avg duration"
        yAxisProps={{ tickFormatter: (value: number) => numberFmt.format(value) }}
        rightYAxisProps={{ tickFormatter: formatDuration }}
        tooltipProps={{ content: ({ label, payload }) => <ExecutionTrendTooltip label={label} payload={payload} /> }}
        curveType="monotone"
        maxBarWidth={28}
        series={[
          { name: 'runs', label: SERIES_META.runs.label, color: SERIES_META.runs.color, type: 'bar', yAxisId: 'left' },
          {
            name: 'avgSeconds',
            label: SERIES_META.avgSeconds.label,
            color: SERIES_META.avgSeconds.color,
            type: 'line',
            yAxisId: 'right',
          },
        ]}
        xAxisProps={data.length > 10 ? { angle: -45, height: 60, textAnchor: 'end' } : undefined}
      />
    </InsightCard>
  );
}
