// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getApiConfig: vi.fn() }));
vi.mock('@/lib/api/root-config', () => ({ getApiConfig: mocks.getApiConfig }));
vi.mock('@/server/actions/oauth.actions', () => ({ getOAuthProviders: vi.fn().mockResolvedValue([]) }));
vi.mock('@/lib/auth/cookies', () => ({ getAuthCookies: vi.fn().mockResolvedValue({}) }));
vi.mock('@/components/features/auth/LoginForm', () => ({ default: () => null }));
vi.mock('@/components/ui/layout/Modal', () => ({ default: () => null }));

import LoginModal from './page';
import type { ReactElement } from 'react';

const formProps = async (searchParams: Record<string, string>) => {
  const modal = (await LoginModal({ searchParams: Promise.resolve(searchParams) })) as ReactElement<{
    children: ReactElement<Record<string, unknown>>;
  }>;
  return modal.props.children.props;
};

describe('intercepted login modal', () => {
  beforeEach(() => vi.clearAllMocks());

  it('passes the community flags and the password-reset notice', async () => {
    mocks.getApiConfig.mockResolvedValue({ edition: 'community', registration_open: false });
    const props = await formProps({ reason: 'password_reset' });
    expect(props).toMatchObject({ isCommunity: true, registrationOpen: false, passwordReset: true });
  });

  it('cloud keeps registration open', async () => {
    mocks.getApiConfig.mockResolvedValue({ edition: 'cloud' });
    expect(await formProps({})).toMatchObject({ isCommunity: false, registrationOpen: true });
  });
});
