// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

const mocks = vi.hoisted(() => ({
  getApiConfig: vi.fn(),
  isAuthenticated: vi.fn(),
  preview: vi.fn(),
}));
vi.mock('@/lib/api/root-config', () => ({ getApiConfig: mocks.getApiConfig }));
vi.mock('@/lib/auth/session', () => ({ isAuthenticated: mocks.isAuthenticated }));
vi.mock('@/server/actions/invitation-link.actions', () => ({ previewInvitationAction: mocks.preview }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));
vi.mock('@/components/ui/layout/CenteredContainer', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/components/features/auth/LinkNoLongerValid', () => ({
  LinkNoLongerValid: () => <p>This link is no longer valid.</p>,
}));
vi.mock('@/components/features/auth/InviteSetPasswordForm', () => ({
  InviteSetPasswordForm: (p: { token: string; invitedName: string }) => (
    <div>form {p.invitedName} {p.token}</div>
  ),
}));

import InvitePage from './page';

const props = { params: Promise.resolve({ token: 'tok' }) };
const html = async () => renderToStaticMarkup(await InvitePage(props));

describe('/authentication/invite/[token]', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getApiConfig.mockResolvedValue({ edition: 'community' });
    mocks.isAuthenticated.mockResolvedValue(false);
    mocks.preview.mockResolvedValue({ status: 'valid', invited_name: 'ann', expires_at: '2030-01-01T00:00:00Z' });
  });

  it('is a 404 in cloud, without calling the API', async () => {
    mocks.getApiConfig.mockResolvedValue({ edition: 'cloud' });
    await expect(InvitePage(props)).rejects.toThrow('NEXT_NOT_FOUND');
    expect(mocks.preview).not.toHaveBeenCalled();
  });

  it('renders the form for a valid invitation', async () => {
    expect(await html()).toContain('form ann tok');
    expect(mocks.preview).toHaveBeenCalledWith('tok');
  });

  it('renders the dead-link message and no form', async () => {
    mocks.preview.mockResolvedValue({ status: 'invalid' });
    const out = await html();
    expect(out).toContain('no longer valid');
    expect(out).not.toContain('form ');
  });

  it('sends a signed-in user to /core', async () => {
    mocks.isAuthenticated.mockResolvedValue(true);
    await expect(InvitePage(props)).rejects.toThrow('NEXT_REDIRECT /core');
  });
});
