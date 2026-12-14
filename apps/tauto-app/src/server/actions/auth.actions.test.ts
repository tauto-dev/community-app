// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  cookieGet: vi.fn(),
  cookieDelete: vi.fn(),
  decryptToken: vi.fn(),
  setAuthCookies: vi.fn(),
  clearAuthCookies: vi.fn(),
  forwardBackendSessionCookie: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
}));
vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({ get: mocks.cookieGet, delete: mocks.cookieDelete })),
}));
vi.mock('@/config/app.config', () => ({
  config: { api: { rootURL: 'http://api' }, auth: { cookieNames: { token: 'auth_token' } } },
}));
vi.mock('@/lib/cache/revalidate', () => ({ revalidateTag: mocks.revalidateTag }));
vi.mock('@/lib/api/root-config', () => ({ getJwtLifetimeMs: vi.fn(async () => 60_000) }));
vi.mock('@/lib/auth/token-crypto', () => ({ decryptToken: mocks.decryptToken }));
vi.mock('@/lib/auth/cookies', () => ({
  setAuthCookies: mocks.setAuthCookies,
  clearAuthCookies: mocks.clearAuthCookies,
  forwardBackendSessionCookie: mocks.forwardBackendSessionCookie,
}));
vi.mock('@/lib/logger/server', () => ({
  createServerLogger: () => ({ warn: vi.fn(), error: vi.fn(), info: vi.fn(), debug: vi.fn() }),
}));

import { identifyEmailAction, loginAction, logoutAction, registerAction } from './auth.actions';

const fetchMock = vi.fn();
const EMAIL = 'user@example.com';
const PASSWORD = 'strongpassword123';
const STATE = { success: false, error: null };

function reply(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });
}

function form(values: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) fd.set(k, v);
  return fd;
}

const credentials = (extra: Record<string, string> = {}) => form({ email: EMAIL, password: PASSWORD, ...extra });

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal('fetch', fetchMock);
  mocks.cookieGet.mockReturnValue(undefined);
  mocks.decryptToken.mockResolvedValue(undefined);
});

describe('loginAction success', () => {
  const ok = () =>
    reply(200, { data: 'jwt-abc', username: 'alice', exp: 1_900_000_000_000 }, { 'set-cookie': 'session=s1; Path=/; HttpOnly' });

  it('posts the credentials form-encoded to the login endpoint', async () => {
    fetchMock.mockResolvedValue(ok());

    await loginAction(STATE, credentials()).catch(() => undefined);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('http://api/api/v1/auth/login');
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toBe('application/x-www-form-urlencoded');
    expect(init.body.toString()).toBe(`email=user%40example.com&password=${PASSWORD}`);
  });

  it('sets the auth cookies from the API response, forwards the backend session cookie and redirects to the dashboard', async () => {
    fetchMock.mockResolvedValue(ok());

    await expect(loginAction(STATE, credentials())).rejects.toThrow('NEXT_REDIRECT /core');

    expect(mocks.forwardBackendSessionCookie).toHaveBeenCalledWith('session=s1; Path=/; HttpOnly');
    expect(mocks.setAuthCookies).toHaveBeenCalledWith('jwt-abc', 1_900_000_000_000, 'alice', EMAIL);
  });

  it('computes the expiry from the configured JWT lifetime when the API sends no exp', async () => {
    vi.useFakeTimers({ now: 1_000_000 });
    try {
      fetchMock.mockResolvedValue(reply(200, { data: 'jwt-abc', username: 'alice' }));

      await expect(loginAction(STATE, credentials())).rejects.toThrow('NEXT_REDIRECT');

      expect(mocks.setAuthCookies).toHaveBeenCalledWith('jwt-abc', 1_060_000, 'alice', EMAIL);
    } finally {
      vi.useRealTimers();
    }
  });

  it('invalidates the sso, namespace and invitation caches after login', async () => {
    fetchMock.mockResolvedValue(ok());

    await loginAction(STATE, credentials()).catch(() => undefined);

    expect(mocks.revalidateTag.mock.calls.map(([t]) => t)).toEqual(['sso-status', 'namespaces', 'invitations']);
  });

  it('redirects to a safe callbackUrl after login', async () => {
    fetchMock.mockResolvedValue(ok());

    await expect(loginAction(STATE, credentials({ callbackUrl: '/core/team/projects?x=1' }))).rejects.toThrow(
      'NEXT_REDIRECT /core/team/projects?x=1',
    );
  });

  it.each(['//evil.example.com', 'https://evil.example.com', '/authentication/login'])(
    'ignores the unsafe callbackUrl %s and goes to the dashboard',
    async (callbackUrl) => {
      fetchMock.mockResolvedValue(ok());

      await expect(loginAction(STATE, credentials({ callbackUrl }))).rejects.toThrow('NEXT_REDIRECT /core');
    },
  );
});

describe('loginAction failures', () => {
  it('returns the error and sets no cookie when the password is wrong', async () => {
    fetchMock.mockResolvedValue(reply(401, { error: 'Invalid credentials' }));

    const result = await loginAction(STATE, credentials());

    expect(result).toEqual({ success: false, error: 'Invalid credentials' });
    expect(mocks.setAuthCookies).not.toHaveBeenCalled();
    expect(mocks.forwardBackendSessionCookie).not.toHaveBeenCalled();
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });

  it('shows a generic message when the API error has no text', async () => {
    fetchMock.mockResolvedValue(reply(401, {}));

    const result = await loginAction(STATE, credentials());

    expect(result.success).toBe(false);
    expect(result.error).toMatch(/incorrect email or password/i);
  });

  it('shows the generic message, not a parser error, when the error body is HTML', async () => {
    fetchMock.mockResolvedValue(new Response('<html>502 Bad Gateway</html>', { status: 502 }));

    const result = await loginAction(STATE, credentials());

    expect(result.success).toBe(false);
    expect(result.error).toMatch(/incorrect email or password/i);
  });

  it.each([
    ['no token', { username: 'ada' }],
    ['an empty token', { data: '', username: 'ada' }],
    ['a 2FA answer without its partial token', { requires_2fa: true, username: 'ada' }],
  ])('refuses a 200 answer with %s and sets no cookie', async (_name, body) => {
    fetchMock.mockResolvedValue(reply(200, body));

    const result = await loginAction(STATE, credentials());

    expect(result.success).toBe(false);
    expect(result.error).toMatch(/unexpected answer/i);
    expect(mocks.setAuthCookies).not.toHaveBeenCalled();
  });

  it('rejects an invalid form without calling the API', async () => {
    const result = await loginAction(STATE, form({ email: 'not-an-email', password: '' }));

    expect(result.success).toBe(false);
    expect(result.error).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mocks.setAuthCookies).not.toHaveBeenCalled();
  });

  it('returns the error message instead of throwing when the API is unreachable', async () => {
    fetchMock.mockRejectedValue(new Error('connect ECONNREFUSED'));

    const result = await loginAction(STATE, credentials());

    expect(result).toEqual({ success: false, error: 'connect ECONNREFUSED' });
    expect(mocks.setAuthCookies).not.toHaveBeenCalled();
  });
});

describe('loginAction two-factor branch', () => {
  it('returns the 2FA challenge with the partial token and sets no cookie', async () => {
    fetchMock.mockResolvedValue(reply(200, { requires_2fa: true, partial_token: 'partial-1', username: 'alice' }));

    const result = await loginAction(STATE, credentials({ callbackUrl: '/core/team' }));

    expect(result).toEqual({
      success: true,
      error: null,
      data: {
        requires_2fa: true,
        requires_2fa_setup: false,
        partial_token: 'partial-1',
        username: 'alice',
        callbackUrl: '/core/team',
      },
    });
    expect(mocks.setAuthCookies).not.toHaveBeenCalled();
    expect(mocks.forwardBackendSessionCookie).not.toHaveBeenCalled();
  });

  it('returns the 2FA setup challenge when the account must enrol first', async () => {
    fetchMock.mockResolvedValue(reply(200, { requires_2fa_setup: true, partial_token: 'partial-2', username: 'bob' }));

    const result = await loginAction(STATE, credentials());

    expect(result.data).toMatchObject({ requires_2fa: false, requires_2fa_setup: true, partial_token: 'partial-2' });
    expect(mocks.setAuthCookies).not.toHaveBeenCalled();
  });
});

describe('logoutAction', () => {
  const cookieValues: Record<string, string> = { auth_token: 'enc-token', session: 'sess-1' };

  beforeEach(() => {
    mocks.cookieGet.mockImplementation((n: string) => (cookieValues[n] ? { value: cookieValues[n] } : undefined));
    mocks.decryptToken.mockResolvedValue('plain-jwt');
  });

  it('asks the API to blacklist the JWT and end the session, then clears cookies and redirects to login', async () => {
    fetchMock.mockResolvedValue(reply(200, {}));

    await expect(logoutAction()).rejects.toThrow('NEXT_REDIRECT /authentication/login');

    expect(mocks.decryptToken).toHaveBeenCalledWith('enc-token');
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('http://api/api/v1/auth/logout');
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({
      Authorization: 'Bearer plain-jwt',
      Cookie: 'session=sess-1',
      'X-TAUTO-FRONT': '1',
    });
    expect(mocks.clearAuthCookies).toHaveBeenCalledTimes(1);
    expect(mocks.cookieDelete).toHaveBeenCalledWith('session');
    expect(mocks.revalidateTag.mock.calls.map(([t]) => t)).toEqual(['sso-status', 'namespaces', 'invitations']);
  });

  it('still clears cookies and redirects when the backend logout call fails', async () => {
    fetchMock.mockRejectedValue(new Error('api down'));

    await expect(logoutAction()).rejects.toThrow('NEXT_REDIRECT /authentication/login');

    expect(mocks.clearAuthCookies).toHaveBeenCalledTimes(1);
    expect(mocks.cookieDelete).toHaveBeenCalledWith('session');
  });

  it('sends no Authorization or Cookie header when there is no token or session', async () => {
    mocks.cookieGet.mockReturnValue(undefined);
    mocks.decryptToken.mockResolvedValue(undefined);
    fetchMock.mockResolvedValue(reply(200, {}));

    await logoutAction().catch(() => undefined);

    expect(fetchMock.mock.calls[0]![1].headers).toEqual({ 'X-TAUTO-FRONT': '1' });
  });

  it('calls the IdP end-session URL in the background for SSO users', async () => {
    fetchMock
      .mockResolvedValueOnce(reply(200, { idp_logout_url: 'https://idp.example.com/logout?id_token_hint=x' }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    await expect(logoutAction()).rejects.toThrow('NEXT_REDIRECT /authentication/login');

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]!).toEqual(['https://idp.example.com/logout?id_token_hint=x', { method: 'GET' }]);
  });

  it('does not call the IdP for a user without an idp_logout_url', async () => {
    fetchMock.mockResolvedValue(reply(200, {}));

    await logoutAction().catch(() => undefined);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('still redirects to login when the IdP call fails', async () => {
    fetchMock
      .mockResolvedValueOnce(reply(200, { idp_logout_url: 'https://idp.example.com/logout' }))
      .mockRejectedValueOnce(new Error('idp down'));

    await expect(logoutAction()).rejects.toThrow('NEXT_REDIRECT /authentication/login');
  });
});

describe('identifyEmailAction', () => {
  const NONE = { exists: false, has_password: false, has_otp: false, has_oauth: false };

  it('returns the identify result from the API', async () => {
    const found = { exists: true, has_password: true, has_otp: false, has_oauth: true };
    fetchMock.mockResolvedValue(reply(200, found));

    expect(await identifyEmailAction(EMAIL)).toEqual(found);
    expect(fetchMock.mock.calls[0]![0]).toBe('http://api/api/v1/auth/identify');
    expect(fetchMock.mock.calls[0]![1].body.toString()).toBe('email=user%40example.com');
  });

  it('answers "no such account" on a non-ok response rather than throwing', async () => {
    fetchMock.mockResolvedValue(reply(429, { error: 'rate limited' }));

    expect(await identifyEmailAction(EMAIL)).toEqual(NONE);
  });

  it('answers "no such account" when the API is unreachable', async () => {
    fetchMock.mockRejectedValue(new Error('down'));

    expect(await identifyEmailAction(EMAIL)).toEqual(NONE);
  });
});

describe('identifyEmailAction', () => {
  it('returns the methods the API reports', async () => {
    const methods = { exists: true, has_password: true, has_otp: false, has_oauth: false };
    fetchMock.mockResolvedValue(reply(200, methods));

    expect(await identifyEmailAction(EMAIL)).toEqual(methods);
  });

  it('falls back to "unknown account" on a malformed answer', async () => {
    fetchMock.mockResolvedValue(reply(200, { exists: 'yes' }));

    expect(await identifyEmailAction(EMAIL)).toEqual({
      exists: false,
      has_password: false,
      has_otp: false,
      has_oauth: false,
    });
  });
});

describe('registerAction responses', () => {
  const regForm = (extra: Record<string, string> = {}) =>
    form({ name: 'New User', email: EMAIL, password: 'Str0ng!Passw0rd', confirmPassword: 'Str0ng!Passw0rd', terms: 'on', ...extra });

  it('signs in on a TokenResponse (community: no email step)', async () => {
    fetchMock.mockResolvedValue(
      reply(201, { data: 'jwt-abc', username: 'alice', exp: 1_900_000_000_000 }, { 'set-cookie': 'session=s1; Path=/' }),
    );

    const result = await registerAction(STATE, regForm());

    expect(result).toEqual({ success: true, error: null, data: { signed_in: true } });
    expect(mocks.forwardBackendSessionCookie).toHaveBeenCalledWith('session=s1; Path=/');
    expect(mocks.setAuthCookies).toHaveBeenCalledWith('jwt-abc', 1_900_000_000_000, 'alice', EMAIL);
    expect(mocks.revalidateTag.mock.calls.map(([t]) => t)).toEqual(['sso-status', 'namespaces', 'invitations']);
  });

  it('returns the 2FA step on a PartialTokenResponse and sets no cookie', async () => {
    fetchMock.mockResolvedValue(
      reply(201, { partial_token: 'p-tok', requires_2fa_setup: true, username: 'alice' }),
    );

    const result = await registerAction(STATE, regForm());

    expect(result.data).toEqual({
      requires_2fa: false,
      requires_2fa_setup: true,
      partial_token: 'p-tok',
      username: 'alice',
      callbackUrl: undefined,
    });
    expect(mocks.setAuthCookies).not.toHaveBeenCalled();
  });

  it('sets no cookie on a RegisterResponse or a malformed body', async () => {
    fetchMock.mockResolvedValueOnce(reply(201, { message: 'ok', verification_required: true }));
    expect((await registerAction(STATE, regForm())).data).toEqual({ verify_email: true, email: EMAIL });
    fetchMock.mockResolvedValueOnce(reply(201, { data: '', username: 'alice' }));
    expect((await registerAction(STATE, regForm())).success).toBe(false);
    fetchMock.mockResolvedValueOnce(reply(201, { partial_token: 'p', username: 'alice' }));
    expect((await registerAction(STATE, regForm())).success).toBe(false);
    expect(mocks.setAuthCookies).not.toHaveBeenCalled();
    expect(mocks.forwardBackendSessionCookie).not.toHaveBeenCalled();
  });

  it('forwards invitation_token to the API', async () => {
    fetchMock.mockResolvedValue(reply(201, { message: 'ok', verification_required: true }));

    await registerAction(STATE, regForm({ invitation_token: 'inv-123' }));

    expect(new URLSearchParams(fetchMock.mock.calls[0]![1].body.toString()).get('invitation_token')).toBe('inv-123');
  });

  it('omits invitation_token when absent', async () => {
    fetchMock.mockResolvedValue(reply(201, { message: 'ok', verification_required: true }));

    await registerAction(STATE, regForm());

    expect(new URLSearchParams(fetchMock.mock.calls[0]![1].body.toString()).has('invitation_token')).toBe(false);
  });

  it('turns the community registration codes into messages and keeps the code', async () => {
    fetchMock.mockResolvedValueOnce(reply(400, { error: 'invitation_invalid' }));
    const gone = await registerAction(STATE, regForm({ invitation_token: 'inv-123' }));
    expect(gone).toMatchObject({ success: false, code: 'invitation_invalid' });
    expect(gone.error).toMatch(/no longer valid/i);

    fetchMock.mockResolvedValueOnce(reply(403, { error: 'registration_closed' }));
    expect(await registerAction(STATE, regForm())).toMatchObject({ code: 'registration_closed' });

    fetchMock.mockResolvedValueOnce(reply(409, { error: 'Email already exists' }));
    const other = await registerAction(STATE, regForm());
    expect(other).toMatchObject({ success: false, error: 'Email already exists' });
    expect(other.code).toBeUndefined();
  });
});
