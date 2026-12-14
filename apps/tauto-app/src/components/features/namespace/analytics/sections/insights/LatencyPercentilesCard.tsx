'use client';

import { SimpleGrid, Stack, Text } from '@mantine/core';
import { RadialBarChart } from '@mantine/charts';
import { HiOutlineClock } from 'react-icons/hi2';
import { InsightCard } from './InsightCard';
import {
  CHART_COLORS,
  formatDuration,
} from '@/components/features/namespace/statistics/utils';
import type { ExecutionMetricsSummary } from '@/types';

interface LatencyPercentilesCardProps {
  summary: ExecutionMetricsSummary | null;
}

interface Stat {
  label: string;
  seconds: number;
  color: string;
}

export function LatencyPercentilesCard({ summary }: LatencyPercentilesCardProps) {
  const median = summary?.median_seconds ?? 0;
  const p95 = summary?.p95_seconds ?? 0;

  const isEmpty = (summary?.run_count ?? 0) === 0 || (median === 0 && p95 === 0);

  // Radial bars share one angular scale, so they read as relative latency.
  const radialData = [
    { name: 'P95', value: p95, color: CHART_COLORS.failed },
    { name: 'Median', value: median, color: CHART_COLORS.running },
  ];

  const stats: Stat[] = [
    { label: 'Median', seconds: median, color: CHART_COLORS.running },
    { label: 'P95', seconds: p95, color: CHART_COLORS.failed },
  ];

  return (
    <InsightCard
      title="Latency percentiles"
      description="Median and 95th-percentile run duration — tail latency the averages hide"
      icon={<HiOutlineClock size={18} />}
      isEmpty={isEmpty}
      emptyMessage="No timing data for the selected range."
    >
      <Stack gap="md" align="center">
        <RadialBarChart
          data={radialData}
          dataKey="value"
          h={170}
          w={220}
          barSize={14}
          withBackground
          startAngle={90}
          endAngle={-270}
        />

        <SimpleGrid cols={2} spacing="sm" className="w-full">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: stat.color }}
              />
              <div>
                <Text size="xs" c="dimmed">
                  {stat.label}
                </Text>
                <Text size="sm" fw={600} className="tabular-nums">
                  {formatDuration(stat.seconds)}
                </Text>
              </div>
            </div>
          ))}
        </SimpleGrid>
      </Stack>
    </InsightCard>
  );
}
