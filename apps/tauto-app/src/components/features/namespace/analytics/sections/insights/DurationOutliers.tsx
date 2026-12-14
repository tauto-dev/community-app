'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Text } from '@mantine/core';
import { HiOutlineArrowTrendingUp } from 'react-icons/hi2';
import { InsightCard } from './InsightCard';
import { formatDuration } from '@/components/features/namespace/statistics/utils';
import { StatusBadge } from '@/components/ui/data-display/StatusBadge';
import { ROUTES } from '@/config/constants';
import type { ExecutionMetricsSummary, ExecutionTopRun } from '@/types';

interface DurationOutliersProps {
  topRuns: ExecutionTopRun[];
  namespace: string;
  summary: ExecutionMetricsSummary | null;
}

const MAX_ROWS = 10;

// Explicit locale + UTC timeZone so server and client render identical text
// (Intl.DateTimeFormat(undefined, ...) resolves the runtime's own locale/
// timezone, which differs between server and browser and hydration-mismatches).
const startedFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});

const ratioFmt = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

function formatStarted(runnedAt: string): string {
  const d = new Date(runnedAt);
  return Number.isNaN(d.getTime()) ? '—' : startedFmt.format(d);
}

/**
 * Ranked list of the slowest completed runs in the selected range. Each row
 * links to the run detail page so an outlier can be inspected in one click —
 * replaces the former date/duration scatter, which left points unlabeled and
 * unactionable.
 */
export function DurationOutliers({ topRuns, namespace, summary }: DurationOutliersProps) {
  const rows = useMemo(
    () =>
      topRuns
        .toSorted((a, b) => (b.duration_seconds ?? 0) - (a.duration_seconds ?? 0))
        .slice(0, MAX_ROWS),
    [topRuns]
  );

  const maxDuration = rows[0]?.duration_seconds ?? 0;
  const median = summary?.median_seconds ?? 0;
  const runCount = summary?.run_count ?? 0;

  return (
    <InsightCard
      title="Duration outliers"
      description="Slowest runs in the selected range — click a run to inspect it"
      icon={<HiOutlineArrowTrendingUp size={18} />}
      isEmpty={rows.length === 0}
      emptyMessage="No completed runs to analyze for the selected range."
      headerRight={
        rows.length > 0 && runCount > 0 ? (
          <Text size="xs" c="dimmed" fw={500}>
            slowest {rows.length} of {runCount.toLocaleString()}
          </Text>
        ) : null
      }
    >
      <ol className="m-0 flex list-none flex-col gap-1 p-0">
        {rows.map((run, index) => {
          // Still-running runs have no duration yet.
          const duration = run.duration_seconds ?? 0;
          const ratio = median > 0 ? duration / median : 0;
          const widthPct = maxDuration > 0 ? (duration / maxDuration) * 100 : 0;

          return (
            <li key={`${run.name}-${run.runnedAt}`}>
              <Link
                href={ROUTES.run(namespace, run.name)}
                title={run.name}
                className="block rounded-md px-2 py-1.5 no-underline transition-colors hover:bg-surface-2"
              >
                <div className="flex items-center gap-2">
                  <Text size="xs" c="dimmed" className="w-5 shrink-0 text-right tabular-nums">
                    {index + 1}
                  </Text>
                  <Text size="sm" fw={500} className="min-w-0 flex-1 truncate text-content-primary">
                    {run.name}
                  </Text>
                  <StatusBadge status={run.status} size="sm" className="shrink-0" />
                  <Text size="xs" c="dimmed" className="hidden w-28 shrink-0 text-right tabular-nums sm:block">
                    {formatStarted(run.runnedAt)}
                  </Text>
                </div>
                <div className="mt-1 flex items-center gap-2 pl-7">
                  <div className="h-2 min-w-0 flex-1 overflow-hidden rounded bg-surface-2">
                    <div
                      className="h-full rounded bg-brand-500"
                      style={{ width: `${Math.max(widthPct, 0.5)}%`, minWidth: 2 }}
                    />
                  </div>
                  <Text size="xs" fw={600} className="w-16 shrink-0 text-right tabular-nums text-content-secondary">
                    {formatDuration(duration)}
                  </Text>
                  <Text size="xs" c="dimmed" className="w-24 shrink-0 whitespace-nowrap text-right tabular-nums">
                    {ratio >= 2 ? `${ratioFmt.format(ratio)}× median` : ''}
                  </Text>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </InsightCard>
  );
}
