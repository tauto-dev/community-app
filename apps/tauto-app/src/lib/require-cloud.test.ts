// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getApiConfig: vi.fn() }));
vi.mock('@/lib/api/root-config', () => ({ getApiConfig: mocks.getApiConfig }));
vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

import { requireCloud } from './require-cloud';

describe('requireCloud', () => {
  beforeEach(() => vi.clearAllMocks());

  it('404s in community', async () => {
    mocks.getApiConfig.mockResolvedValue({ edition: 'community' });
    await expect(requireCloud()).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it.each(['cloud', undefined])('passes for edition %s', async (edition) => {
    mocks.getApiConfig.mockResolvedValue({ edition });
    await expect(requireCloud()).resolves.toBeUndefined();
  });
});
