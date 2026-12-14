import { beforeEach, expect, it, vi } from 'vitest';
import { act, render, screen } from '@/test/render';
import { fetchExecutionMetrics } from '@/server/actions/statistics.actions';
import type { ExecutionMetrics } from '@/types';
import ExecutionTimeChart from './ExecutionTimeChart';

vi.mock('@/server/actions/statistics.actions', () => ({ fetchExecutionMetrics: vi.fn() }));

const range = { from_date: '2026-10-01', to_date: '2026-10-31' };

function metrics(time_series: ExecutionMetrics['time_series']): ExecutionMetrics {
  return { time_series, summary: null, runners: [] } as unknown as ExecutionMetrics;
}

beforeEach(() => vi.clearAllMocks());

it('shows only the loader while the first fetch is pending', async () => {
  let resolve!: (value: ExecutionMetrics) => void;
  vi.mocked(fetchExecutionMetrics).mockReturnValue(new Promise((r) => { resolve = r; }));
  render(<ExecutionTimeChart namespace="ns" dateRange={range} granularity="daily" />);

  expect(screen.queryByText('No matching data')).not.toBeInTheDocument();
  // React entangles async transitions: a promise left pending would keep the next test pending too.
  await act(async () => resolve(metrics([])));
});

it('shows the empty state once the fetch returns no points', async () => {
  vi.mocked(fetchExecutionMetrics).mockResolvedValue(metrics([]));
  // The fetch runs in an async transition; act() flushes its state updates.
  render(<ExecutionTimeChart namespace="ns" dateRange={range} granularity="daily" />);
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)));

  expect(screen.getByText('No matching data')).toBeInTheDocument();
});
