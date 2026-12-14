// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getApiConfig: vi.fn(),
  getSSOStatus: vi.fn(),
}));
vi.mock('@/lib/api/root-config', () => ({ getApiConfig: mocks.getApiConfig }));
vi.mock('@/edition', () => ({ getSSOStatus: mocks.getSSOStatus }));
vi.mock('@/lib/auth/validation', () => ({ requireAuth: vi.fn() }));
vi.mock('@/server/services/api.service', () => ({ getNamespaces: vi.fn().mockResolvedValue(['ns']) }));
vi.mock('@/edition/server', () => ({ getVisibleBillingNotice: vi.fn() }));
vi.mock('@/lib/auth/namespace-permissions', () => ({ getNamespacePermissionMap: vi.fn().mockResolvedValue({}) }));
vi.mock('@/contexts/NamespacePermissionContext', () => ({ NamespacePermissionProvider: () => null }));
vi.mock('@/server/services/branding.service', () => ({ getWorkspaceBranding: vi.fn().mockResolvedValue(null) }));
vi.mock('@/components/ui/layout/Frame', () => ({ default: () => null }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
}));

import NamespaceLayout from './layout';

const props = { children: null, params: Promise.resolve({ namespace: 'ns' }) };

describe('namespace layout SSO gate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSSOStatus.mockResolvedValue({ sso_enforced: true, sso_verified: false });
  });

  it('redirects to the SSO gate in cloud', async () => {
    mocks.getApiConfig.mockResolvedValue({ edition: 'cloud', billing_enabled: false });
    await expect(NamespaceLayout(props)).rejects.toThrow('NEXT_REDIRECT /authentication/sso');
  });

  it('skips the SSO gate in community', async () => {
    mocks.getApiConfig.mockResolvedValue({ edition: 'community', billing_enabled: false });
    await expect(NamespaceLayout(props)).resolves.toBeTruthy();
    expect(mocks.getSSOStatus).not.toHaveBeenCalled();
  });
});
