'use client';

import { useMemo } from 'react';
import { BarChart } from '@mantine/charts';
import { HiOutlineUsers } from 'react-icons/hi2';
import { ChartDataTable } from '@tauto/ui';
import { InsightCard } from './InsightCard';
import { CHART_COLORS, categoryAxisWidth, formatDuration } from '@/components/features/namespace/statistics/utils';
import type { RunDistributionItem } from '@/types';

interface TopUsersChartProps {
  byUser: RunDistributionItem[];
  limit?: number;
}

const numberFmt = new Intl.NumberFormat('en-US');

function truncate(label: string, max = 22): string {
  return label.length > max ? `${label.slice(0, max - 1)}…` : label;
}

export function TopUsersChart({ byUser, limit = 8 }: TopUsersChartProps) {
  const data = useMemo(
    () =>
      byUser
        .toSorted((a, b) => b.count - a.count)
        .slice(0, limit)
        .map((item) => ({
          user: truncate(item.label || 'Unknown'),
          runs: item.count,
          duration: item.total_duration_seconds,
        })),
    [byUser, limit]
  );

  return (
    <InsightCard
      title="Top users by activity"
      description="Who drives the most automation across the selected range"
      icon={<HiOutlineUsers size={18} />}
      isEmpty={data.length === 0}
      emptyMessage="No per-user run data for the selected range."
    >
      <>
      <BarChart
        role="img"
        aria-label={`Runs per user, ${data.length} users`}
        h={Math.max(220, data.length * 38)}
        data={data}
        dataKey="user"
        orientation="vertical"
        yAxisProps={{ width: categoryAxisWidth(data.map((d) => d.user)) }}
        barProps={{ radius: 4 }}
        gridAxis="x"
        withTooltip
        valueFormatter={(value) => numberFmt.format(value)}
        series={[{ name: 'runs', label: 'Runs', color: CHART_COLORS.total }]}
        tooltipProps={{
          content: ({ label, payload }) => {
            if (!payload || payload.length === 0) return null;
            const row = payload[0]?.payload as { runs: number; duration: number } | undefined;
            if (!row) return null;
            return (
              <div className="rounded-md border border-line bg-surface px-3 py-2 text-sm shadow-md">
                <div className="font-semibold">{label}</div>
                <div>{numberFmt.format(row.runs)} runs</div>
                <div className="text-content-muted">
                  {formatDuration(row.duration)} total
                </div>
              </div>
            );
          },
        }}
      />
      <ChartDataTable
        caption="Runs per user"
        columns={['User', 'Runs', 'Total duration']}
        rows={data.map((d) => [d.user, numberFmt.format(d.runs), formatDuration(d.duration)])}
      />
      </>
    </InsightCard>
  );
}
