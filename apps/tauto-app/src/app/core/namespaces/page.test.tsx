// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getApiConfig: vi.fn(), getNamespaces: vi.fn() }));
vi.mock('@/lib/api/root-config', () => ({ getApiConfig: mocks.getApiConfig }));
vi.mock('@/server/services/api.service', () => ({
  getNamespaces: mocks.getNamespaces,
}));
vi.mock('@/lib/auth/validation', () => ({ requireAuth: vi.fn() }));
vi.mock('@/edition/server', () => ({ NamespacesIndex: () => null }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

import NamespacesIndexPage from './page';

describe('namespaces list in community', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getApiConfig.mockResolvedValue({ edition: 'community' });
  });

  it('list redirects to the first namespace', async () => {
    mocks.getNamespaces.mockResolvedValue(['acme', 'other']);
    await expect(NamespacesIndexPage()).rejects.toThrow('NEXT_REDIRECT /core/acme');
  });

  it('list 404s when the user has none', async () => {
    mocks.getNamespaces.mockResolvedValue([]);
    await expect(NamespacesIndexPage()).rejects.toThrow('NEXT_NOT_FOUND');
  });
});
