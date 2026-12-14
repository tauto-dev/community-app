// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

const mocks = vi.hoisted(() => ({ getApiConfig: vi.fn() }));
vi.mock('@/lib/api/root-config', () => ({ getApiConfig: mocks.getApiConfig }));
vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));
vi.mock('@/components/ui/layout/CenteredContainer', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/components/features/auth/ResetPasswordForm', () => ({
  ResetPasswordForm: ({ token }: { token: string }) => <div>reset form {token}</div>,
}));

import ResetPage from './page';

const props = { params: Promise.resolve({ token: 'tok' }) };

describe('/authentication/reset/[token]', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getApiConfig.mockResolvedValue({ edition: 'community' });
  });

  it('is a 404 in cloud', async () => {
    mocks.getApiConfig.mockResolvedValue({ edition: 'cloud' });
    await expect(ResetPage(props)).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('renders the form in community', async () => {
    expect(renderToStaticMarkup(await ResetPage(props))).toContain('reset form tok');
  });
});
