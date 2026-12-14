import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@/test/render';

const actions = vi.hoisted(() => ({
  fetchExecutionMetrics: vi.fn(),
  fetchFilteredStatistics: vi.fn(),
  fetchRunDistribution: vi.fn(),
  fetchTenantInsights: vi.fn(),
}));
vi.mock('@/server/actions/statistics.actions', () => actions);

import ExecutionTimeChart from '@/components/features/namespace/ExecutionTimeChart';
import RunDistributionPanel from '@/components/features/namespace/RunDistributionPanel';
import { analyticsRequests, defaultRanges, seedKey, takeSeed } from '@/lib/analytics/seed';
import { OpsHealthSection } from './sections/OpsHealthSection';

const TODAY = '2026-11-18';
const LAST_30 = defaultRanges(TODAY).lastThirtyDays;
const METRICS = { time_series: [], summary: null, runners: ['r1'], top_runs: [] };

beforeEach(() => vi.clearAllMocks());

describe('defaultRanges', () => {
  it('ends on the given day', () => {
    expect(defaultRanges(TODAY)).toEqual({
      lastThirtyDays: { from_date: '2026-10-19', to_date: TODAY },
      thisYear: { from_date: '2026-01-01', to_date: TODAY },
    });
  });
});

describe('takeSeed', () => {
  it('serves a matching request, and drops the seed on the first different one', () => {
    const ref = { current: { key: 'a', data: 1 } as { key: string; data: number } | undefined };

    expect(takeSeed(ref, 'a')).toBe(1);
    expect(takeSeed(ref, 'a')).toBe(1); // Strict Mode re-runs the mount effect
    expect(takeSeed(ref, 'b')).toBeUndefined();
    expect(takeSeed(ref, 'a')).toBeUndefined();
  });
});

describe('a seeded section does not fetch on mount', () => {
  it('OpsHealthSection', async () => {
    const ops = analyticsRequests.ops(LAST_30);
    render(
      <OpsHealthSection
        namespace="teamone"
        seeds={{ today: TODAY, ops: { key: seedKey('teamone', ops), data: { series: [], run_status: [] } as never } }}
      />,
    );

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(actions.fetchFilteredStatistics).not.toHaveBeenCalled();
  });

  it('ExecutionTimeChart reports the seeded runners and fetches once the range changes', async () => {
    const onRunners = vi.fn();
    const filters = analyticsRequests.metrics('daily', LAST_30);
    const seed = { key: seedKey('teamone', filters), data: METRICS as never };
    const { rerender } = render(
      <ExecutionTimeChart namespace="teamone" dateRange={LAST_30} granularity="daily" seed={seed} onRunnersChange={onRunners} />,
    );

    await waitFor(() => expect(onRunners).toHaveBeenCalledWith(['r1']));
    expect(actions.fetchExecutionMetrics).not.toHaveBeenCalled();

    actions.fetchExecutionMetrics.mockResolvedValue(METRICS);
    rerender(<ExecutionTimeChart namespace="teamone" dateRange={LAST_30} granularity="weekly" seed={seed} onRunnersChange={onRunners} />);

    await waitFor(() => expect(actions.fetchExecutionMetrics).toHaveBeenCalledTimes(1));
  });

  it('RunDistributionPanel', async () => {
    const range = { ...LAST_30, runner: undefined };
    render(
      <RunDistributionPanel
        namespace="teamone"
        dateRange={range}
        seed={{ key: seedKey('teamone', 'status', range), data: { data: [] } as never }}
      />,
    );

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(actions.fetchRunDistribution).not.toHaveBeenCalled();
  });
});
