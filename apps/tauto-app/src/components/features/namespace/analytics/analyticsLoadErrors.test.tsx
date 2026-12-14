import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';

const actions = vi.hoisted(() => ({
  fetchExecutionMetrics: vi.fn(),
  fetchFilteredStatistics: vi.fn(),
  fetchRunDistribution: vi.fn(),
  fetchTenantInsights: vi.fn(),
}));
vi.mock('@/server/actions/statistics.actions', () => actions);

import ExecutionTimeChart from '@/components/features/namespace/ExecutionTimeChart';
import RunDistributionPanel from '@/components/features/namespace/RunDistributionPanel';
import { OpsHealthSection } from './sections/OpsHealthSection';

// Stable references: these are effect dependencies.
const RANGE = {};

beforeEach(() => {
  vi.clearAllMocks();
});

// The actions answer null when the fetch failed. That is not "no data".
describe('a failed analytics fetch is an error with a retry, not an empty state', () => {
  it('ExecutionTimeChart', async () => {
    actions.fetchExecutionMetrics
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ time_series: [], summary: null, runners: [], top_runs: [] });
    render(<ExecutionTimeChart namespace="teamone" dateRange={RANGE} granularity="daily" />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load');
    expect(screen.queryByText('No data available yet')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('No data available yet')).toBeInTheDocument();
    expect(actions.fetchExecutionMetrics).toHaveBeenCalledTimes(2);
  });

  it('OpsHealthSection', async () => {
    actions.fetchFilteredStatistics.mockResolvedValue(null);
    render(<OpsHealthSection namespace="teamone" />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load');
    expect(screen.queryByText('Run reliability')).toBeNull();
  });

  it('RunDistributionPanel, when the action rejects', async () => {
    actions.fetchRunDistribution.mockRejectedValue(new Error('network'));
    render(<RunDistributionPanel namespace="teamone" dateRange={RANGE} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load');
  });
});
