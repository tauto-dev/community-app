'use client';

import { useState, useCallback, useTransition } from 'react';
import { AreaChart } from '@mantine/charts';
import {
  Paper,
  Title,
  Text,
  Group,
  Loader,
} from '@mantine/core';
import { HiOutlineChartSquareBar } from 'react-icons/hi';
import { ChartDataTable } from '@tauto/ui';
import type { StatPoint } from '@/types';

const NUMBER_FMT = new Intl.NumberFormat('en-US');
import {
  defaultDateRange,
  formatDateForApi,
  normalizeStats,
} from './utils';
import { MetricsRangeControls } from './MetricsRangeControls';
import { AnalyticsLoadError } from '@/components/features/namespace/analytics/AnalyticsLoadError';
import { AnalyticsEmpty } from '@/components/features/namespace/analytics/AnalyticsEmpty';
import { fetchFilteredStatistics } from '@/server/actions/statistics.actions';

interface RunStatusChartProps {
  namespace: string;
  initialSeriesData: StatPoint[];
}

/** The API filters for a picked range: only the ends that are set. */
function rangeFilters([from, to]: [Date | null, Date | null]) {
  return {
    ...(from && { from_date: formatDateForApi(from) }),
    ...(to && { to_date: formatDateForApi(to) }),
  };
}

const daysLabel = (n: number) => `${n} day${n === 1 ? '' : 's'}`;

export function RunStatusChart({ namespace, initialSeriesData }: RunStatusChartProps) {
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>(defaultDateRange);
  const [chartData, setChartData] = useState<StatPoint[] | null>(null);
  const [isPending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>('Last 30 days');

  const displayData = chartData ?? initialSeriesData;

  const handleDateRangeChange = useCallback(
    (value: [Date | null, Date | null], presetLabel?: string) => {
      setDateRange(value);
      setActivePreset(presetLabel ?? null);
      // Half a range is still being picked: wait for the other end.
      if (Boolean(value[0]) !== Boolean(value[1])) return;
      startTransition(async () => {
        const result = await fetchFilteredStatistics(namespace, rangeFilters(value)).catch(() => null);
        // A failed fetch must not leave the previous range's data on screen
        // under the new dates.
        setFailed(result === null);
        if (result) setChartData(normalizeStats(result).seriesData);
      });
    },
    [namespace]
  );

  return (
    <Paper
      p="xl"
      radius="lg"
      withBorder
      shadow="sm"
      className="bg-gradient-to-br from-surface to-surface-2"
    >
      <Group justify="space-between" align="flex-end" mb="md" wrap="wrap" gap="sm">
        <div>
          <Title order={4} className="text-content-primary">
            Run status summary
          </Title>
          <Text size="sm" c="dimmed">
            {isPending ? 'Loading…' : `${daysLabel(displayData.length)} · Hover points for details`}
          </Text>
        </div>

        <MetricsRangeControls
          value={dateRange}
          onChange={handleDateRangeChange}
          activePreset={activePreset}
        />
      </Group>

      <div className="relative">
        {isPending && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[color-mix(in_srgb,var(--bg-surface)_60%,transparent)] rounded-md">
            <Loader size="md" color="violet" type="dots" />
          </div>
        )}

        {failed && !isPending ? (
          <AnalyticsLoadError
            onRetry={() => handleDateRangeChange(dateRange, activePreset ?? undefined)}
          />
        ) : !isPending && displayData.length === 0 ? (
          <AnalyticsEmpty
            icon={<HiOutlineChartSquareBar size={48} />}
            color="teal"
            filtered={Boolean(dateRange[0] || dateRange[1])}
            filteredHint="Try adjusting the date range to see results."
            emptyHint="Statistics will appear here once run data is collected for this namespace."
          />
        ) : displayData.length > 0 && (
          <>
          <AreaChart
            role="img"
            aria-label={`Run status per day over ${displayData.length} days`}
            className="align-middle rounded-md"
            h={270}
            data={displayData}
            dataKey="date"
            series={[
              { name: 'failed', label: 'Failed', color: 'red.6' },
              { name: 'succeed', label: 'Succeeded', color: 'teal.6' },
            ]}
            type="stacked"
            curveType="monotone"
            withTooltip
            xAxisLabel="Day"
            yAxisLabel="Runs"
            valueFormatter={(v) => NUMBER_FMT.format(Number(v) || 0)}
            tooltipAnimationDuration={200}
            xAxisProps={
              displayData.length > 10
                ? { angle: -45, height: 80 }
                : undefined
            }
            yAxisProps={{ width: 60 }}
          />
          <ChartDataTable
            caption="Run status per day"
            columns={['Day', 'Succeeded', 'Failed']}
            rows={displayData.map((p) => [p.date, NUMBER_FMT.format(p.succeed), NUMBER_FMT.format(p.failed)])}
          />
          </>
        )}
      </div>
    </Paper>
  );
}
