/**
 * Analytics page: run reliability, execution metrics, and insights —
 * split out of the workspace page so execution analytics has its own
 * top-level home separate from Settings. The sections are client components
 * that refetch when their range changes; their first load is fetched here, in
 * parallel (see lib/analytics/seed.ts).
 */

import type { Metadata } from 'next';
import AnalyticsDashboard from '@/components/features/namespace/analytics/AnalyticsDashboard';
import ForbiddenResource from '@/components/ui/feedback/ForbiddenResource';
import { requireAuth } from '@/lib/auth/validation';
import { getWorkspaceCapabilities } from '@/server/services/workspace-capabilities.service';
import dayjs from 'dayjs';
import {
  fetchExecutionMetrics,
  fetchFilteredStatistics,
  fetchRunDistribution,
  fetchTenantInsights,
} from '@/server/actions/statistics.actions';
import { analyticsRequests, defaultRanges, seedKey, type AnalyticsSeeds, type Seed } from '@/lib/analytics/seed';

/** A seed from a result, or none when the fetch failed (the section then retries itself). */
async function seed<T>(key: string, request: Promise<T | null>): Promise<Seed<T> | undefined> {
  const data = await request.catch(() => null);
  return data === null ? undefined : { key, data };
}

async function loadSeeds(namespace: string): Promise<AnalyticsSeeds> {
  const today = dayjs().format('YYYY-MM-DD');
  const ranges = defaultRanges(today);
  const ops = analyticsRequests.ops(ranges.lastThirtyDays);
  const metrics = analyticsRequests.metrics('daily', ranges.lastThirtyDays);
  const distribution = { ...ranges.lastThirtyDays, runner: undefined };
  const insights = analyticsRequests.insights('daily', ranges.thisYear);
  const [opsSeed, metricsSeed, distributionSeed, insightsSeed] = await Promise.all([
    seed(seedKey(namespace, ops), fetchFilteredStatistics(namespace, ops)),
    seed(seedKey(namespace, metrics), fetchExecutionMetrics(namespace, metrics)),
    seed(seedKey(namespace, 'status', distribution), fetchRunDistribution(namespace, 'status', distribution)),
    seed(seedKey(namespace, insights), fetchTenantInsights(namespace, insights)),
  ]);
  return { today, ops: opsSeed, metrics: metricsSeed, distribution: distributionSeed, insights: insightsSeed };
}

export const metadata: Metadata = { title: 'Analytics' };

interface AnalyticsPageProps {
  params: Promise<{ namespace: string }>;
}

export default async function AnalyticsPage({ params }: AnalyticsPageProps) {
  const { namespace } = await params;
  await requireAuth();

  const capabilities = await getWorkspaceCapabilities(namespace);
  if (!capabilities.statistics?.read.allowed) {
    return <ForbiddenResource resource="statistics" namespace={namespace} requiredPermission="statistics:r" />;
  }

  return <AnalyticsDashboard namespace={namespace} seeds={await loadSeeds(namespace)} />;
}
