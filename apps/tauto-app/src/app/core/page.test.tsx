// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getApiConfig: vi.fn() }));
vi.mock('@/lib/api/root-config', () => ({ getApiConfig: mocks.getApiConfig }));
vi.mock('@/components/features/namespace/CorePageClient', () => ({ default: () => null }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
}));

import CorePage from './page';

describe('/core without a last-namespace cookie', () => {
  beforeEach(() => vi.clearAllMocks());

  it('community goes to the namespaces redirect, never the picker', async () => {
    mocks.getApiConfig.mockResolvedValue({ edition: 'community' });
    await expect(CorePage()).rejects.toThrow('NEXT_REDIRECT /core/namespaces');
  });

  it('cloud keeps the picker', async () => {
    mocks.getApiConfig.mockResolvedValue({ edition: 'cloud' });
    await expect(CorePage()).resolves.toBeTruthy();
  });
});
