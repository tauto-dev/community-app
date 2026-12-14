// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { APIError, ForbiddenError, NotFoundError } from '@/lib/api/errors';

const { post, warn } = vi.hoisted(() => ({ post: vi.fn(), warn: vi.fn() }));
vi.mock('@/lib/api/fetcher', () => ({ rootApi: { post } }));
vi.mock('@/lib/auth/session', () => ({ getSession: vi.fn(async () => ({ isAuthenticated: true })) }));
vi.mock('@/lib/logger/server', () => ({
  createServerLogger: () => ({ warn, error: warn, info: warn, debug: warn }),
}));

import { createPasswordResetLinkAction } from './password-reset-link.actions';

describe('createPasswordResetLinkAction', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns the link and expiry, asking the fetcher not to redirect on 401/403', async () => {
    post.mockResolvedValue({ res: { reset_url: 'http://x/r#t', expires_at: '2030-01-01T00:00:00Z' } });
    const res = await createPasswordResetLinkAction(7);
    expect(res).toEqual({ success: true, resetUrl: 'http://x/r#t', expiresAt: '2030-01-01T00:00:00Z' });
    expect(post).toHaveBeenCalledWith('/api/v1/users/7/password-reset-link', undefined, {
      throwOnForbidden: true,
      throwOnUnauthorized: true,
    });
  });

  it.each([
    [new ForbiddenError('cannot_reset_own_password'), "You can't reset your own password here. Use Account settings."],
    [new ForbiddenError('cannot_grant_target_roles'), "You can't reset the password of a user with roles you can't grant."],
    [new ForbiddenError('Forbidden'), "You don't have permission to reset passwords."],
    [new APIError(409, 'user_disabled', 'user_disabled'), 'This account is disabled, so its password cannot be reset.'],
    [new NotFoundError('User not found'), 'User not found.'],
  ])('maps %s', async (err, message) => {
    post.mockRejectedValue(err);
    expect(await createPasswordResetLinkAction(7)).toEqual({ success: false, error: message });
  });

  it('maps 429', async () => {
    post.mockRejectedValue(new APIError(429, 'Too many requests', 'rate_limited'));
    expect(await createPasswordResetLinkAction(7)).toEqual({
      success: false,
      error: 'Too many attempts. Try again in a few minutes.',
    });
  });

  it.each([['7/../x'], [0], [-1], [1.5], [NaN]])('rejects id %s without calling the API', async (id) => {
    const res = await createPasswordResetLinkAction(id as unknown as number);
    expect(res.success).toBe(false);
    expect(post).not.toHaveBeenCalled();
  });

  it('never logs the url', async () => {
    post.mockResolvedValue({ res: { reset_url: 'http://x/r#secret', expires_at: 'e' } });
    await createPasswordResetLinkAction(7);
    expect(JSON.stringify(warn.mock.calls)).not.toContain('secret');
  });
});
