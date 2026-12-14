'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { Group, SimpleGrid, Skeleton, Stack, Text } from '@mantine/core';
import dayjs from 'dayjs';
import { AnalyticsLoadError } from '@/components/features/namespace/analytics/AnalyticsLoadError';
import {
  MetricsRangeControls,
  type Granularity,
} from '@/components/features/namespace/statistics/MetricsRangeControls';
import { fetchTenantInsights } from '@/server/actions/statistics.actions';
import type { TenantInsights } from '@/types';
import { analyticsRequests, defaultRanges, seedKey, takeSeed, type AnalyticsSeeds } from '@/lib/analytics/seed';

function ChartFallback({ height }: { height: number }) {
  return <Skeleton height={height} radius="lg" />;
}
const cardFallback = (h: number) => {
  const Fallback = () => <ChartFallback height={h} />;
  Fallback.displayName = `ChartFallback(${h})`;
  return Fallback;
};

const LatencyPercentilesCard = dynamic(
  () => import('./LatencyPercentilesCard').then((m) => m.LatencyPercentilesCard),
  { ssr: false, loading: cardFallback(280) }
);
const ExecutionTrendComposite = dynamic(
  () => import('./ExecutionTrendComposite').then((m) => m.ExecutionTrendComposite),
  { ssr: false, loading: cardFallback(340) }
);
const TopUsersChart = dynamic(
  () => import('./TopUsersChart').then((m) => m.TopUsersChart),
  { ssr: false, loading: cardFallback(340) }
);
const RunActivityHeatmap = dynamic(
  () => import('./RunActivityHeatmap').then((m) => m.RunActivityHeatmap),
  { ssr: false, loading: cardFallback(220) }
);
const RunFlowSankey = dynamic(
  () => import('./RunFlowSankey').then((m) => m.RunFlowSankey),
  { ssr: false, loading: cardFallback(300) }
);
const DurationOutliers = dynamic(
  () => import('./DurationOutliers').then((m) => m.DurationOutliers),
  { ssr: false, loading: cardFallback(340) }
);

interface InsightsSectionProps {
  namespace: string;
  seeds?: AnalyticsSeeds;
}

/** This year, ending on the server's "today" when seeded (so the first request matches). */
function defaultRange(today?: string): [Date, Date] {
  const { from_date, to_date } = defaultRanges(today ?? dayjs().format('YYYY-MM-DD')).thisYear;
  return [dayjs(from_date).toDate(), dayjs(to_date).toDate()];
}

export function InsightsSection({ namespace, seeds }: InsightsSectionProps) {
  const seedRef = useRef(seeds?.insights);
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>(() => defaultRange(seeds?.today));
  const [granularity, setGranularity] = useState<Granularity>('daily');
  const [activePreset, setActivePreset] = useState<string | null>('This year');
  const [insights, setInsights] = useState<TenantInsights | null>(seeds?.insights?.data ?? null);
  const [loaded, setLoaded] = useState(Boolean(seeds?.insights));
  const [attempt, setAttempt] = useState(0);
  const [isPending, startTransition] = useTransition();

  const apiFilters = useMemo(() => {
    const fmt = (d: Date) => dayjs(d).format('YYYY-MM-DD');
    return analyticsRequests.insights(granularity, {
      from_date: dateRange[0] ? fmt(dateRange[0]) : undefined,
      to_date: dateRange[1] ? fmt(dateRange[1]) : undefined,
    });
  }, [dateRange, granularity]);

  useEffect(() => {
    let active = true;
    const seeded = takeSeed(seedRef, seedKey(namespace, apiFilters));
    if (seeded) {
      setInsights(seeded);
      setLoaded(true);
      return;
    }
    startTransition(async () => {
      const result = await fetchTenantInsights(namespace, apiFilters).catch(() => null);
      if (active) {
        setInsights(result);
        setLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, [namespace, apiFilters, attempt]);

  const handleDateChange = useCallback(
    (value: [Date | null, Date | null], presetLabel?: string) => {
      setDateRange(value);
      setActivePreset(presetLabel ?? null);
    },
    []
  );

  const showSkeletons = !loaded;

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
        <Text size="sm" c="dimmed">
          Tenant-wide analytics — throughput, latency, outcomes, and who drives automation
        </Text>
        <MetricsRangeControls
          value={dateRange}
          onChange={handleDateChange}
          activePreset={activePreset}
          granularity={granularity}
          onGranularityChange={setGranularity}
        />
      </Group>

      {showSkeletons ? (
        <Stack gap="md">
          <Skeleton height={340} radius="lg" />
          <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md">
            <Skeleton height={280} radius="lg" />
            <Skeleton height={280} radius="lg" />
          </SimpleGrid>
          <Skeleton height={220} radius="lg" />
          <Skeleton height={300} radius="lg" />
          <Skeleton height={340} radius="lg" />
        </Stack>
      ) : !insights ? (
        // null covers both a failed fetch and an unverified SSO session, and
        // only the first is worth a retry: say both.
        <Stack gap="xs">
          <AnalyticsLoadError onRetry={() => setAttempt((n) => n + 1)} retrying={isPending} />
          <Text size="xs" c="dimmed">
            If this namespace enforces single sign-on, complete SSO verification first.
          </Text>
        </Stack>
      ) : (
        <Stack gap="md" style={{ opacity: isPending ? 0.6 : 1, transition: 'opacity 150ms' }}>
          <ExecutionTrendComposite
            series={insights.execution?.time_series ?? []}
            summary={insights.execution?.summary ?? null}
          />

          <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md">
            <LatencyPercentilesCard summary={insights.execution?.summary ?? null} />
            <TopUsersChart byUser={insights.byUser} />
          </SimpleGrid>

          <RunActivityHeatmap daily={insights.daily} />

          <RunFlowSankey flow={insights.runFlow} />

          <DurationOutliers
            topRuns={insights.topRuns}
            namespace={namespace}
            summary={insights.execution?.summary ?? null}
          />
        </Stack>
      )}
    </Stack>
  );
}
