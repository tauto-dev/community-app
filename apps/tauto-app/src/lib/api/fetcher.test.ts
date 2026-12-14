// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getAuthToken: vi.fn(),
  getSession: vi.fn(),
  clearAuthCookies: vi.fn(),
  cookieGet: vi.fn(),
  incoming: new Map<string, string>(),
}));

vi.mock('next/navigation', () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
}));
vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({ get: mocks.cookieGet })),
  headers: vi.fn(async () => mocks.incoming),
}));
vi.mock('@/lib/auth/session', () => ({ getAuthToken: mocks.getAuthToken, getSession: mocks.getSession }));
vi.mock('@/lib/auth/cookies', () => ({ clearAuthCookies: mocks.clearAuthCookies }));
vi.mock('@/config/app.config', () => ({
  config: { api: { rootURL: 'http://root', tenantURL: 'http://tenant', retries: 0, timeout: 5000 } },
}));

vi.mock('@/lib/logger/server', () => ({
  createServerLogger: () => ({ warn: vi.fn(), error: vi.fn(), info: vi.fn(), debug: vi.fn() }),
}));

const fetchMock = vi.fn();

function reply(status: number, body: unknown, contentType = 'application/json') {
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  return new Response(payload, { status, headers: { 'Content-Type': contentType } });
}

/** Fresh module per test: the CSRF token is memoised at module level. */
async function load() {
  vi.resetModules();
  return import('./fetcher');
}

function callsTo(url: string) {
  return fetchMock.mock.calls.filter(([u]) => u === url);
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.stubGlobal('fetch', fetchMock);
  mocks.incoming = new Map();
  mocks.getAuthToken.mockResolvedValue('jwt-123');
  mocks.getSession.mockResolvedValue({ isAuthenticated: true });
  mocks.cookieGet.mockImplementation((name: string) => (name === 'session' ? { value: 'sess-abc' } : undefined));
  fetchMock.mockImplementation(async (url: string) =>
    url === 'http://root/api/csrf-token' ? reply(200, { csrf_token: 'csrf-1' }) : reply(200, { data: { ok: true } }),
  );
});

describe('request building', () => {
  it('sends the bearer token and no CSRF or cookie on a GET', async () => {
    const { api } = await load();

    await api.get('/things');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('http://root/things');
    expect(init.method).toBe('GET');
    expect(init.headers.Authorization).toBe('Bearer jwt-123');
    expect(init.headers['X-CSRFToken']).toBeUndefined();
    expect(init.headers.Cookie).toBeUndefined();
    expect(mocks.cookieGet).not.toHaveBeenCalled();
  });

  it('fetches a CSRF token with the session cookie and sends it with the bearer and cookie on a POST', async () => {
    const { api } = await load();

    await api.post('/things', { a: '1' });

    const [csrfUrl, csrfInit] = fetchMock.mock.calls[0]!;
    expect(csrfUrl).toBe('http://root/api/csrf-token');
    expect(csrfInit.headers.Cookie).toBe('session=sess-abc');
    const [url, init] = fetchMock.mock.calls[1]!;
    expect(url).toBe('http://root/things');
    expect(init.headers).toMatchObject({
      Authorization: 'Bearer jwt-123',
      'X-CSRFToken': 'csrf-1',
      Cookie: 'session=sess-abc',
    });
  });

  it.each(['PUT', 'PATCH', 'DELETE'] as const)('fetches a CSRF token for %s', async (method) => {
    const { fetchAPI } = await load();

    await fetchAPI('/things', { method });

    expect(callsTo('http://root/api/csrf-token')).toHaveLength(1);
    expect(fetchMock.mock.calls[1]![1].headers['X-CSRFToken']).toBe('csrf-1');
  });

  it('reuses the cached CSRF token across mutations', async () => {
    const { api } = await load();

    await api.post('/a', {});
    await api.post('/b', {});

    expect(callsTo('http://root/api/csrf-token')).toHaveLength(1);
    expect(fetchMock.mock.calls[2]![1].headers['X-CSRFToken']).toBe('csrf-1');
  });

  it('skips the CSRF fetch with skipCsrf and sends no token header', async () => {
    const { fetchAPI } = await load();

    await fetchAPI('/things', { method: 'POST', skipCsrf: true });

    expect(callsTo('http://root/api/csrf-token')).toHaveLength(0);
    expect(fetchMock.mock.calls[0]![1].headers['X-CSRFToken']).toBeUndefined();
  });

  it('sends no bearer when skipAuth is set, and skips the session check', async () => {
    const { fetchAPI } = await load();

    await fetchAPI('/public', { method: 'POST', skipAuth: true });

    expect(mocks.getSession).not.toHaveBeenCalled();
    const init = fetchMock.mock.calls.at(-1)![1];
    expect(init.headers.Authorization).toBeUndefined();
  });

  it('encodes the body as x-www-form-urlencoded by default', async () => {
    const { api } = await load();

    await api.post('/things', { name: 'a b', n: '2' });

    const init = fetchMock.mock.calls.at(-1)![1];
    expect(init.headers['Content-Type']).toBe('application/x-www-form-urlencoded');
    expect(init.body).toBe('name=a+b&n=2');
  });

  it('sends an array value as a repeated field', async () => {
    const { api } = await load();

    await api.post('/things', { name: 'a', vault_credentials: ['dev', 'prod'] });

    expect(fetchMock.mock.calls.at(-1)![1].body).toBe(
      'name=a&vault_credentials=dev&vault_credentials=prod'
    );
  });

  it('sends JSON when json is true, keeping null values', async () => {
    const { api } = await load();

    await api.put('/limit', { limit_cents: null }, { json: true });

    const init = fetchMock.mock.calls.at(-1)![1];
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(init.body).toBe('{"limit_cents":null}');
  });

  it('targets the tenant base URL, or an explicit baseURL override', async () => {
    const { tenantApi, api } = await load();

    await tenantApi.get('/t');
    await api.get('/b', { baseURL: 'http://other' });

    expect(fetchMock.mock.calls.map(([u]) => u)).toEqual(['http://tenant/t', 'http://other/b']);
  });

  it('forwards only the last, well-formed X-Forwarded-For hop', async () => {
    mocks.incoming = new Map([['x-forwarded-for', '6.6.6.6, 10.0.0.7']]);
    const { api } = await load();

    await api.get('/things');

    expect(fetchMock.mock.calls[0]![1].headers['X-Forwarded-For']).toBe('10.0.0.7');
  });

  it('drops a malformed X-Forwarded-For value', async () => {
    mocks.incoming = new Map([['x-forwarded-for', '1.2.3.4, <script>']]);
    const { api } = await load();

    await api.get('/things');

    expect(fetchMock.mock.calls[0]![1].headers['X-Forwarded-For']).toBeUndefined();
  });

  it('returns the unwrapped data, message and status of a successful response', async () => {
    fetchMock.mockResolvedValue(reply(200, { data: { id: 7 }, message: 'done' }));
    const { api } = await load();

    expect(await api.get('/things')).toEqual({ res: { id: 7 }, meta: undefined, message: 'done', error: '', code: 200 });
  });
});

describe('error mapping', () => {
  it('redirects to the session-expired login and clears cookies on a mutation without a valid session', async () => {
    mocks.getSession.mockResolvedValue({ isAuthenticated: false });
    const { api } = await load();

    await expect(api.post('/things', {})).rejects.toThrow('NEXT_REDIRECT /authentication/login?reason=session_expired');
    expect(mocks.clearAuthCookies).toHaveBeenCalledWith({ preserveLoginEmail: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('clears cookies and redirects to login on a 401', async () => {
    fetchMock.mockResolvedValue(reply(401, { error: 'expired' }));
    const { api } = await load();

    await expect(api.get('/things')).rejects.toThrow('NEXT_REDIRECT /authentication/login?reason=session_expired');
    expect(mocks.clearAuthCookies).toHaveBeenCalledWith({ preserveLoginEmail: true });
  });

  it('throws the 401 instead of redirecting when the caller opts in', async () => {
    fetchMock.mockResolvedValue(reply(401, { error: 'Current password is incorrect', message: 'Current password is incorrect' }));
    const { api } = await load();

    await expect(api.get('/things', { throwOnUnauthorized: true })).rejects.toThrow('Current password is incorrect');
    expect(mocks.clearAuthCookies).not.toHaveBeenCalled();
  });

  it('still redirects to login on a 401 that says the session ended, even with throwOnUnauthorized', async () => {
    fetchMock.mockResolvedValue(reply(401, { error: 'Token has expired', message: 'Token has expired' }));
    const { api } = await load();

    await expect(api.get('/things', { throwOnUnauthorized: true })).rejects.toThrow('NEXT_REDIRECT');
    expect(mocks.clearAuthCookies).toHaveBeenCalled();
  });

  it('redirects to the namespace SSO page on a 403 "SSO authentication required"', async () => {
    fetchMock.mockResolvedValue(reply(403, { error: 'forbidden', detail: 'SSO authentication required' }));
    const { api } = await load();

    await expect(api.get('/things?namespace=team one')).rejects.toThrow(
      'NEXT_REDIRECT /authentication/sso?namespace=team%20one',
    );
  });

  it('redirects to access-denied with the namespace on any other 403', async () => {
    fetchMock.mockResolvedValue(reply(403, { error: 'forbidden', message: 'nope' }));
    const { api } = await load();

    await expect(api.get('/things?namespace=team')).rejects.toThrow('NEXT_REDIRECT /access-denied?namespace=team');
  });

  it('redirects to plain access-denied on a 403 without a namespace', async () => {
    fetchMock.mockResolvedValue(reply(403, { error: 'forbidden' }));
    const { api } = await load();

    await expect(api.get('/things')).rejects.toThrow('NEXT_REDIRECT /access-denied');
  });

  it('throws ForbiddenError instead of redirecting on a 403 when throwOnForbidden is set', async () => {
    fetchMock.mockResolvedValue(reply(403, { error: 'forbidden', message: 'no access' }));
    const { api } = await load();
    const { ForbiddenError } = await import('./errors');

    const err = await api.get('/things?namespace=team', { throwOnForbidden: true }).catch((e) => e);

    expect(err).toBeInstanceOf(ForbiddenError);
    expect(err.message).toBe('no access');
  });

  it('maps a 400 body to ValidationError carrying the message and body', async () => {
    const body = { error: 'validation_error', message: 'email is invalid', detail: 'x' };
    fetchMock.mockResolvedValue(reply(400, body));
    const { api } = await load();
    const { ValidationError } = await import('./errors');

    const err = await api.get('/things').catch((e) => e);

    expect(err).toBeInstanceOf(ValidationError);
    expect(err.message).toBe('email is invalid');
    expect(err.data).toEqual(body);
  });

  it('maps a 422 validation answer to ValidationError with the API message', async () => {
    fetchMock.mockResolvedValue(
      reply(422, { error: 'Validation failed', message: 'forks: Input should be a valid integer', detail: [] }),
    );
    const { api } = await load();
    const { ValidationError } = await import('./errors');

    const err = await api.get('/things').catch((e) => e);

    expect(err).toBeInstanceOf(ValidationError);
    expect(err.message).toBe('forks: Input should be a valid integer');
  });

  it('maps a 404 to NotFoundError', async () => {
    fetchMock.mockResolvedValue(reply(404, { message: 'gone' }));
    const { api } = await load();
    const { NotFoundError } = await import('./errors');

    const err = await api.get('/things').catch((e) => e);

    expect(err).toBeInstanceOf(NotFoundError);
    expect(err.message).toBe('gone');
  });

  it('does not crash on a non-JSON error body and falls back to a default message', async () => {
    fetchMock.mockResolvedValue(reply(502, '<html>Bad Gateway</html>', 'text/html'));
    const { api } = await load();

    const err = await api.get('/things').catch((e) => e);

    expect(err).toMatchObject({ code: 502, message: 'Request failed', error: 'HTTP 502' });
  });

  it('does not crash on a malformed JSON error body', async () => {
    fetchMock.mockResolvedValue(reply(500, '{not json'));
    const { api } = await load();

    const err = await api.get('/things').catch((e) => e);

    expect(err).toMatchObject({ code: 500, message: 'Request failed' });
  });

  it('drops the cached CSRF token after the API rejects it with a 400', async () => {
    let csrfCount = 0;
    fetchMock.mockImplementation(async (url: string) => {
      if (url === 'http://root/api/csrf-token') return reply(200, { csrf_token: `csrf-${++csrfCount}` });
      return reply(400, { error: 'CSRF validation failed' });
    });
    const { api } = await load();

    await api.post('/a', {}).catch(() => undefined);
    await api.post('/b', {}).catch(() => undefined);

    expect(csrfCount).toBe(2);
    expect(fetchMock.mock.calls.at(-1)![1].headers['X-CSRFToken']).toBe('csrf-2');
  });

  it('continues without a CSRF header when the token endpoint fails', async () => {
    fetchMock.mockImplementation(async (url: string) =>
      url === 'http://root/api/csrf-token' ? reply(500, {}) : reply(200, { data: 1 }),
    );
    const { api } = await load();

    const result = await api.post('/things', {});

    expect(result.res).toBe(1);
    expect(fetchMock.mock.calls.at(-1)![1].headers['X-CSRFToken']).toBeUndefined();
  });
});

describe('network failures', () => {
  it('surfaces a network failure as a NetworkError with the cause message', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    const { api } = await load();
    const { NetworkError } = await import('./errors');

    const err = await api.get('/things').catch((e) => e);

    expect(err).toBeInstanceOf(NetworkError);
    expect(err.message).toBe('fetch failed');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('retries a failed request after the backoff and returns the later success', async () => {
    vi.useFakeTimers();
    try {
      fetchMock.mockRejectedValueOnce(new TypeError('reset')).mockResolvedValueOnce(reply(200, { data: 'ok' }));
      const { api } = await load();

      const pending = api.get('/things', { retries: 1 });
      await vi.advanceTimersByTimeAsync(1000);

      expect((await pending).res).toBe('ok');
      expect(fetchMock).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not retry a timeout', async () => {
    fetchMock.mockRejectedValue(Object.assign(new Error('timed out'), { name: 'TimeoutError' }));
    const { api } = await load();

    await expect(api.get('/things', { retries: 3 })).rejects.toThrow('timed out');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
