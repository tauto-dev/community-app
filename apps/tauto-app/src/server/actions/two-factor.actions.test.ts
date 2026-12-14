// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  getSession: vi.fn(),
  setAuthCookies: vi.fn(),
  revalidateTag: vi.fn(),
}));
vi.mock('@/lib/api/fetcher', () => ({ rootApi: { post: mocks.post, get: vi.fn() } }));
vi.mock('@/lib/auth/session', () => ({ getSession: mocks.getSession }));
vi.mock('@/lib/auth/cookies', () => ({ setAuthCookies: mocks.setAuthCookies }));
vi.mock('@/lib/cache/revalidate', () => ({ revalidateTag: mocks.revalidateTag }));

import { disable2faAction } from './two-factor.actions';

const STATE = { success: false, error: null };
const form = (code: string) => {
  const fd = new FormData();
  fd.set('code', code);
  return fd;
};

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getSession.mockResolvedValue({ isAuthenticated: true });
});

describe('disable2faAction', () => {
  it('keeps this session on the replacement token the API returns', async () => {
    mocks.post.mockResolvedValue({ res: { message: 'ok', token: 'new-jwt', username: 'ada', exp: 123 } });

    expect(await disable2faAction(STATE, form('123456'))).toEqual({ success: true, error: null });
    expect(mocks.setAuthCookies).toHaveBeenCalledWith('new-jwt', 123, 'ada');
    expect(mocks.revalidateTag).toHaveBeenCalledWith('2fa-status');
  });

  it('sets no cookie when the API returns no token', async () => {
    mocks.post.mockResolvedValue({ res: { message: 'ok' } });

    await disable2faAction(STATE, form('123456'));

    expect(mocks.setAuthCookies).not.toHaveBeenCalled();
  });

  it('refuses when signed out', async () => {
    mocks.getSession.mockResolvedValue({ isAuthenticated: false });

    expect(await disable2faAction(STATE, form('123456'))).toEqual({ success: false, error: 'Not authenticated' });
    expect(mocks.post).not.toHaveBeenCalled();
  });
});
