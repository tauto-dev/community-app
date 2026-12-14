'use client';

import { useMemo } from 'react';
import { Group, Text } from '@mantine/core';
import { Heatmap } from '@mantine/charts';
import { HiOutlineCalendarDays } from 'react-icons/hi2';
import type { StatPoint } from '@/types';
import { InsightCard } from './InsightCard';

interface RunActivityHeatmapProps {
  daily: StatPoint[];
}

import { brandVar } from '@tauto/ui/tokens';

// Brand scale (light → dark): CSS variables, so tints follow the user's accent.
const HEATMAP_COLORS = [brandVar(100), brandVar(200), brandVar(300), brandVar(500), brandVar(700)];

/**
 * GitHub-style activity calendar of daily run volume (succeed + failed) built
 * from `runs.dailyCompleted`. Surfaces cadence and gaps in automation activity
 * at a glance — complements the time-series trend with a calendar view.
 */
export function RunActivityHeatmap({ daily }: RunActivityHeatmapProps) {
  const { data, startDate, endDate, total } = useMemo(() => {
    const map: Record<string, number> = {};
    let sum = 0;
    let min: string | null = null;
    let max: string | null = null;

    for (const point of daily) {
      if (!point.date) continue;
      const day = point.date.slice(0, 10);
      const count = (point.succeed ?? 0) + (point.failed ?? 0);
      map[day] = (map[day] ?? 0) + count;
      sum += count;
      if (!min || day < min) min = day;
      if (!max || day > max) max = day;
    }

    return { data: map, startDate: min, endDate: max, total: sum };
  }, [daily]);

  const isEmpty = total === 0;

  return (
    <InsightCard
      title="Run activity calendar"
      description="Daily run volume across the selected range"
      icon={<HiOutlineCalendarDays size={18} />}
      isEmpty={isEmpty}
      emptyMessage="No completed runs in the selected range."
      headerRight={
        !isEmpty ? (
          <Text size="xs" c="dimmed" fw={500}>
            {total.toLocaleString()} runs
          </Text>
        ) : null
      }
    >
      {!isEmpty && (
        <Group justify="center" w="100%">
          <Heatmap
            data={data}
            startDate={startDate ?? undefined}
            endDate={endDate ?? undefined}
            colors={HEATMAP_COLORS}
            withMonthLabels
            withWeekdayLabels
            withTooltip
            withOutsideDates={false}
            rectSize={13}
            gap={3}
            rectRadius={3}
            getTooltipLabel={({ date, value }) =>
              `${date} — ${value ?? 0} run${(value ?? 0) === 1 ? '' : 's'}`
            }
          />
        </Group>
      )}
    </InsightCard>
  );
}
