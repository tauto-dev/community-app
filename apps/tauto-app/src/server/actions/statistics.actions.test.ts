// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({
  getTenantStatistics: vi.fn(),
  getStatisticsRuns: vi.fn(),
  getEntities: vi.fn(),
  getExecutionMetrics: vi.fn(),
  getRunDistribution: vi.fn(),
  getRunFlow: vi.fn(),
}));
vi.mock('@/server/services/api.service', () => api);
vi.mock('@/edition', () => ({
  getSSOStatus: vi.fn(async () => ({ sso_enforced: false, sso_verified: false })),
}));
vi.mock('@/lib/auth/session', () => ({
  getSession: vi.fn(async () => ({ isAuthenticated: true })),
}));

import { fetchTenantInsights } from './statistics.actions';

beforeEach(() => {
  vi.clearAllMocks();
  api.getExecutionMetrics.mockResolvedValue({ time_series: [], top_runs: [] });
  api.getRunDistribution.mockResolvedValue({ data: [] });
  api.getTenantStatistics.mockResolvedValue({ runs: { dailyCompleted: [] } });
  api.getRunFlow.mockResolvedValue(null);
});

it('returns the insights when every source answers', async () => {
  expect(await fetchTenantInsights('teamone')).toMatchObject({ byUser: [], daily: [] });
});

// A failed source used to become an empty array, which the page showed as
// "no runs in the selected range".
it('answers null, not empty data, when one source fails', async () => {
  api.getRunDistribution.mockRejectedValue(new Error('tenant API down'));

  expect(await fetchTenantInsights('teamone')).toBeNull();
});
