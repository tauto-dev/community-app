// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';
import { setAuthCookies } from '@/lib/auth/cookies';
import { loginAction, registerAction } from './auth.actions';
import { resendVerifyEmailAction, verifyEmailAction } from './otp.actions';

vi.mock('next/navigation', () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
}));
vi.mock('next/headers', () => ({ cookies: vi.fn() }));
vi.mock('@/config/app.config', () => ({ config: { api: { rootURL: 'http://api' } } }));
vi.mock('@/lib/cache/revalidate', () => ({ revalidateTag: vi.fn() }));
vi.mock('@/lib/api/root-config', () => ({ getJwtLifetimeMs: vi.fn(async () => 60_000) }));
vi.mock('@/lib/auth/cookies', () => ({
  setAuthCookies: vi.fn(),
  clearAuthCookies: vi.fn(),
  forwardBackendSessionCookie: vi.fn(),
}));

const fetchMock = vi.fn();
const EMAIL = 'new@example.com';
const STATE = { success: false, error: null };

function reply(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function form(values: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) fd.set(k, v);
  return fd;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('fetch', fetchMock);
});

it('turns a login on an unconfirmed email into the code step', async () => {
  fetchMock.mockResolvedValue(reply(403, { error: 'email_not_verified', message: 'email_not_verified' }));

  const result = await loginAction(STATE, form({ email: EMAIL, password: 'strongpassword123' }));

  expect(result).toEqual({ success: true, error: null, data: { verify_email: true, email: EMAIL } });
  expect(setAuthCookies).not.toHaveBeenCalled();
});

it('keeps other login failures as errors', async () => {
  fetchMock.mockResolvedValue(reply(401, { error: 'Invalid credentials' }));

  const result = await loginAction(STATE, form({ email: EMAIL, password: 'strongpassword123' }));

  expect(result).toEqual({ success: false, error: 'Invalid credentials' });
});

it('register leads to the code step and sets no cookie', async () => {
  fetchMock.mockResolvedValue(reply(201, { message: 'User created successfully', verification_required: true }));

  const result = await registerAction(
    STATE,
    form({
      name: 'New User',
      email: EMAIL,
      password: 'Str0ng!Passw0rd',
      confirmPassword: 'Str0ng!Passw0rd',
      terms: 'on',
    }),
  );

  expect(result.error).toBeNull();
  expect(result.data).toEqual({ verify_email: true, email: EMAIL });
  expect(setAuthCookies).not.toHaveBeenCalled();
});

it('a confirmed code signs in through register/verify', async () => {
  fetchMock.mockResolvedValue(reply(200, { data: 'jwt', username: 'new', exp: 123 }));

  await expect(verifyEmailAction(STATE, form({ email: EMAIL, code: '123456' }))).rejects.toThrow(
    'NEXT_REDIRECT',
  );

  expect(fetchMock.mock.calls[0]?.[0]).toBe('http://api/api/v1/auth/register/verify');
  expect(setAuthCookies).toHaveBeenCalledWith('jwt', 123, 'new', EMAIL);
});

it('a wrong code shows the API message', async () => {
  fetchMock.mockResolvedValue(reply(400, { error: 'Invalid code' }));

  const result = await verifyEmailAction(STATE, form({ email: EMAIL, code: '000000' }));

  expect(result).toEqual({ success: false, error: 'Invalid code' });
});

it('resend posts to register/resend', async () => {
  fetchMock.mockResolvedValue(reply(200, { message: 'sent' }));

  const result = await resendVerifyEmailAction(STATE, form({ email: EMAIL }));

  expect(result).toEqual({ success: true, error: null, data: { email: EMAIL } });
  expect(fetchMock.mock.calls[0]?.[0]).toBe('http://api/api/v1/auth/register/resend');
});
