// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { rootApi } from '@/lib/api/fetcher';
import { sealOAuthFlow } from '@/lib/auth/oauth-flow';
import { GET } from './route';

vi.mock('@/config/env', () => ({ isProduction: false }));
vi.mock('@/config/app.config', () => ({
  config: { app: { url: 'http://localhost:3000' }, auth: { cookieNames: { oauthFlow: 'oauth_flow' } } },
}));
vi.mock('@/lib/api/fetcher', () => ({ rootApi: { post: vi.fn() } }));
vi.mock('@/lib/auth/oauth-flow', () => ({
  OAUTH_FLOW_COOKIE: { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 600 },
  sealOAuthFlow: vi.fn(async () => 'sealed'),
}));

const start = (next: string) =>
  GET(new NextRequest(`http://localhost:3000/authentication/oauth/google/start?next=${encodeURIComponent(next)}`), {
    params: Promise.resolve({ provider: 'google' }),
  });

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(rootApi.post).mockResolvedValue({
    res: { authorization_url: 'https://idp/authorize?x=1', state: 'state-123' },
  } as never);
});

describe('OAuth start', () => {
  it('seals the state with a checked return path and goes to the provider', async () => {
    const res = await start('//evil.com');

    expect(sealOAuthFlow).toHaveBeenCalledWith({ state: 'state-123', provider: 'google', next: '/core' });
    expect(res.headers.get('location')).toBe('https://idp/authorize?x=1');
    expect(res.cookies.get('oauth_flow')?.value).toBe('sealed');
  });

  it('sends the user back to the login page when the API is unreachable', async () => {
    vi.mocked(rootApi.post).mockRejectedValue(new Error('down'));

    const res = await start('/core');

    expect(new URL(res.headers.get('location')!).pathname).toBe('/authentication/login');
  });

  it('never puts anything but a provider id into the API path', async () => {
    const res = await GET(new NextRequest('http://localhost:3000/authentication/oauth/x/start'), {
      params: Promise.resolve({ provider: '../../admin' }),
    });

    expect(rootApi.post).not.toHaveBeenCalled();
    expect(new URL(res.headers.get('location')!).pathname).toBe('/authentication/login');
  });
});
