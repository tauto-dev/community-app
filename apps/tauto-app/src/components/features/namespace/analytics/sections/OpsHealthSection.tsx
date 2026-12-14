'use client';

import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { Paper, SimpleGrid, Skeleton, Text } from '@mantine/core';
import { AreaChart } from '@mantine/charts';
import dayjs from 'dayjs';
import { ChartDataTable } from '@tauto/ui';
import { RingStatCard } from '@/components/ui/data-display/RingStatCard';
import { normalizeStats } from '@/components/features/namespace/statistics/utils';
import { AnalyticsLoadError } from '@/components/features/namespace/analytics/AnalyticsLoadError';
import { fetchFilteredStatistics } from '@/server/actions/statistics.actions';
import type { TenantStatistics } from '@/types';
import { analyticsRequests, defaultRanges, seedKey, takeSeed, type AnalyticsSeeds } from '@/lib/analytics/seed';

const NUMBER_FMT = new Intl.NumberFormat('en-US');

interface OpsHealthSectionProps {
  namespace: string;
  seeds?: AnalyticsSeeds;
}

export function OpsHealthSection({ namespace, seeds }: OpsHealthSectionProps) {
  const seedRef = useRef(seeds?.ops);
  const [statistics, setStatistics] = useState<TenantStatistics | null>(seeds?.ops?.data ?? null);
  const [loaded, setLoaded] = useState(Boolean(seeds?.ops));
  // A null answer is a failed fetch: without this it rendered as "0% reliability".
  const [failed, setFailed] = useState(false);
  const [isPending, startTransition] = useTransition();

  const today = seeds?.today;
  const load = useCallback(() => {
    const filters = analyticsRequests.ops(defaultRanges(today ?? dayjs().format('YYYY-MM-DD')).lastThirtyDays);
    // The page already fetched this exact request: nothing to do on mount.
    if (takeSeed(seedRef, seedKey(namespace, filters)) !== undefined) return;

    startTransition(async () => {
      const result = await fetchFilteredStatistics(namespace, filters).catch(() => null);
      setStatistics(result);
      setFailed(result === null);
      setLoaded(true);
    });
  }, [namespace, today]);

  useEffect(() => {
    load();
  }, [load]);

  if (!loaded) {
    return (
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md">
        <Skeleton height={180} radius="md" />
        <Skeleton height={180} radius="md" />
      </SimpleGrid>
    );
  }

  if (failed) return <AnalyticsLoadError onRetry={load} retrying={isPending} />;

  const { seriesData, runStatus } = normalizeStats(statistics ?? undefined);

  const succeededRuns = Number(runStatus.succeeded ?? runStatus.success ?? 0);
  const failedRuns = Number(runStatus.failed ?? 0);
  const cancelledRuns = Number(runStatus.cancelled ?? runStatus.stopped ?? 0);
  const completedRuns = succeededRuns + failedRuns + cancelledRuns;
  const reliabilityPct = completedRuns > 0 ? Math.round((succeededRuns / completedRuns) * 100) : 0;

  return (
    <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md">
      <RingStatCard
        label="Run reliability"
        value={`${reliabilityPct}%`}
        subtitle={`${succeededRuns} succeeded / ${completedRuns} completed`}
        sections={[
          { value: reliabilityPct, color: 'teal' },
          { value: Math.max(100 - reliabilityPct, 0), color: 'red' },
        ]}
        ringLabel={<Text ta="center" fw={700}>{completedRuns}</Text>}
        badges={[
          { label: `Succeeded ${succeededRuns}`, color: 'green' },
          { label: `Failed ${failedRuns}`, color: 'red' },
          { label: `Cancelled ${cancelledRuns}`, color: 'orange' },
        ]}
      />

      <Paper withBorder radius="md" p="md">
        <Text size="sm" c="dimmed" mb="xs">Daily completed runs</Text>
        {seriesData.length === 0 ? (
          <Text size="sm" c="dimmed" py="xl" ta="center">
            No run data collected yet.
          </Text>
        ) : (
          <>
          <AreaChart
            role="img"
            aria-label={`Daily completed runs, succeeded and failed, over ${seriesData.length} days`}
            className="align-middle rounded-md"
            h={180}
            data={seriesData}
            dataKey="date"
            series={[
              { name: 'failed', label: 'Failed', color: 'red.6' },
              { name: 'succeed', label: 'Succeeded', color: 'teal.6' },
            ]}
            type="stacked"
            curveType="monotone"
            withTooltip
            valueFormatter={(v) => NUMBER_FMT.format(Number(v) || 0)}
            tooltipAnimationDuration={200}
            yAxisProps={{ width: 32, allowDecimals: false }}
            xAxisProps={seriesData.length > 10 ? { angle: -45, height: 60 } : undefined}
          />
          <ChartDataTable
            caption="Daily completed runs"
            columns={['Day', 'Succeeded', 'Failed']}
            rows={seriesData.map((p) => [p.date, NUMBER_FMT.format(p.succeed), NUMBER_FMT.format(p.failed)])}
          />
          </>
        )}
      </Paper>
    </SimpleGrid>
  );
}
