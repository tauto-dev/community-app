// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { unsealOAuthFlow } from '@/lib/auth/oauth-flow';
import { forwardBackendSessionCookie } from '@/lib/auth/cookies';
import { GET } from './route';

vi.mock('next/headers', () => ({ cookies: vi.fn() }));
vi.mock('@/config/env', () => ({ isProduction: false }));
vi.mock('@/config/app.config', () => ({
  config: {
    app: { url: 'http://localhost:3000' },
    api: { rootURL: 'http://api', timeout: 1000 },
    auth: { cookieNames: { token: 'jwt', expiration: 'jwt_exp', username: 'username', oauth2fa: 'oauth_2fa', oauthFlow: 'oauth_flow' } },
  },
}));
vi.mock('@/lib/auth/oauth-flow', () => ({ unsealOAuthFlow: vi.fn() }));
vi.mock('@/lib/auth/cookies', () => ({ forwardBackendSessionCookie: vi.fn() }));
vi.mock('@/lib/api/root-config', () => ({ getJwtLifetimeMs: vi.fn(async () => 60_000) }));
vi.mock('@/lib/api/fetcher-http', () => ({
  apiHeaders: vi.fn(async (base: Record<string, string> = {}) => ({ ...base, 'X-TAUTO-FRONT': '1' })),
}));
vi.mock('@/lib/auth/token-crypto', () => ({ encryptToken: vi.fn(async (v: string) => `enc:${v}`) }));

const fetchMock = vi.fn();
const FLOW = { state: 'state-123', provider: 'google', next: '/core/acme' };

function jar(values: Record<string, string>) {
  const del = vi.fn();
  return {
    get: (name: string) => (name in values ? { name, value: values[name] } : undefined),
    has: (name: string) => name in values,
    // An expiring set (value '') is how cookies are cleared now: count it as the delete it is.
    set: (name: string, value: string) => (value === '' ? del(name) : undefined),
    delete: del,
  };
}

function callback(query: string, provider = 'google') {
  return GET(new NextRequest(`http://localhost:3000/authentication/oauth/${provider}/callback?${query}`), {
    params: Promise.resolve({ provider }),
  });
}

const location = (res: Response) => res.headers.get('location');
const loginError = (res: Response) => new URL(location(res)!).searchParams.get('oauth_error');

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('fetch', fetchMock);
  vi.mocked(cookies).mockResolvedValue(jar({ oauth_flow: 'sealed' }) as never);
  vi.mocked(unsealOAuthFlow).mockResolvedValue(FLOW);
  fetchMock.mockResolvedValue(
    new Response(JSON.stringify({ jwt: 'token', username: 'ada', exp: 0 }), {
      status: 200,
      headers: { 'set-cookie': 'session=abc; Path=/; HttpOnly' },
    }),
  );
});

describe('OAuth callback', () => {
  it('signs in, forwards the API session and goes to the sealed destination', async () => {
    const res = await callback('code=abc&state=state-123');

    expect(fetchMock).toHaveBeenCalledWith(
      'http://api/api/v1/auth/oauth/google/finish',
      expect.objectContaining({ body: JSON.stringify({ code: 'abc', state: 'state-123' }) }),
    );
    // Token refresh and logout (tenant SSO's OIDC refresh included) need it.
    expect(forwardBackendSessionCookie).toHaveBeenCalledWith('session=abc; Path=/; HttpOnly');
    expect(location(res)).toBe('http://localhost:3000/core/acme');
    expect(res.cookies.get('jwt')?.value).toBe('enc:token');
  });

  it('refuses a state this browser did not start, without calling the API', async () => {
    const res = await callback('code=abc&state=someone-elses');

    expect(fetchMock).not.toHaveBeenCalled();
    expect(loginError(res)).toBe('Sign-in expired. Please try again.');
  });

  it('refuses a callback for another provider than the one started', async () => {
    await callback('code=abc&state=state-123', 'github');

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows a fixed text for a provider error, never its description', async () => {
    const res = await callback('error=access_denied&error_description=Call%20evil.example');

    expect(loginError(res)).toBe('You cancelled the sign-in or denied access. Please try again.');
  });

  it("shows the API's refusal on the login page", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ detail: 'Email address not provided. Please try again.' }), { status: 401 }));

    const res = await callback('code=abc&state=state-123');

    expect(loginError(res)).toBe('Email address not provided. Please try again.');
    expect(forwardBackendSessionCookie).not.toHaveBeenCalled();
  });

  it('hands the result to the opener tab in a popup', async () => {
    vi.mocked(cookies).mockResolvedValue(jar({ oauth_flow: 'sealed', auth_popup: '1' }) as never);

    const res = await callback('code=abc&state=state-123');

    expect(location(res)).toBe('http://localhost:3000/authentication/popup/done?to=%2Fcore%2Facme');
  });
});
