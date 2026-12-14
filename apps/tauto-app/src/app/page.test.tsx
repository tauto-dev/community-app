// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getApiConfig: vi.fn(), isAuthenticated: vi.fn() }));
vi.mock('@/lib/api/root-config', () => ({ getApiConfig: mocks.getApiConfig }));
vi.mock('@/lib/auth/session', () => ({ isAuthenticated: mocks.isAuthenticated }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
}));
vi.mock('@/edition/server', () => ({ MarketingHome: () => null }));

import HomePage from './page';

describe('/ in community', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getApiConfig.mockResolvedValue({ edition: 'community' });
  });

  it('sends a signed-in user to /core', async () => {
    mocks.isAuthenticated.mockResolvedValue(true);
    await expect(HomePage()).rejects.toThrow('NEXT_REDIRECT /core');
  });

  it('sends a visitor to the login page', async () => {
    mocks.isAuthenticated.mockResolvedValue(false);
    await expect(HomePage()).rejects.toThrow('NEXT_REDIRECT /authentication/login');
  });

  it('still renders the landing in cloud', async () => {
    mocks.getApiConfig.mockResolvedValue({ edition: 'cloud' });
    await expect(HomePage()).resolves.toBeTruthy();
  });
});
