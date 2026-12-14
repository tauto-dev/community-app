// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  del: vi.fn(),
  getSession: vi.fn(),
}));
vi.mock('@/lib/api/fetcher', () => ({ rootApi: { post: mocks.post, delete: mocks.del } }));
vi.mock('@/lib/auth/session', () => ({ getSession: mocks.getSession }));
vi.mock('@/lib/auth/cookies', () => ({ clearAuthCookies: vi.fn() }));
vi.mock('@/lib/cache/revalidate', () => ({ revalidateTag: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: vi.fn(async () => ({ delete: vi.fn() })) }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
}));

import {
  changeEmailNowAction,
  changePasswordNowAction,
  deleteAccountAction,
} from './account.actions';

const STATE = { success: false, error: null };
const form = (fields: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
};
const PW = { currentPassword: 'Old-pass1!', newPassword: 'New-pass1!', confirmNewPassword: 'New-pass1!' };

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getSession.mockResolvedValue({ isAuthenticated: true });
});

describe('changePasswordNowAction', () => {
  it('posts the passwords and the TOTP code in one request', async () => {
    mocks.post.mockResolvedValue({ res: { message: 'Password changed', verification_required: false } });

    const result = await changePasswordNowAction(STATE, form({ ...PW, totpCode: '123456' }));

    expect(result).toEqual({ success: true, error: null });
    expect(mocks.post).toHaveBeenCalledWith(
      '/api/v1/users/me/change-password',
      { current_password: 'Old-pass1!', new_password: 'New-pass1!', totp_code: '123456' },
      { throwOnUnauthorized: true },
    );
  });

  it('omits an empty TOTP code', async () => {
    mocks.post.mockResolvedValue({ res: {} });
    await changePasswordNowAction(STATE, form({ ...PW, totpCode: '' }));
    expect(mocks.post.mock.calls[0]![1]).toEqual({ current_password: 'Old-pass1!', new_password: 'New-pass1!' });
  });

  it('shows the API error inline', async () => {
    mocks.post.mockRejectedValue(new Error('Current password is incorrect'));
    expect(await changePasswordNowAction(STATE, form(PW))).toEqual({
      success: false,
      error: 'Current password is incorrect',
    });
  });
});

describe('changeEmailNowAction', () => {
  const fields = { newEmail: 'new@example.com', currentPassword: 'Old-pass1!' };

  it('posts the new address and the current password', async () => {
    mocks.post.mockResolvedValue({ res: { message: 'Email changed' } });

    expect(await changeEmailNowAction(STATE, form(fields))).toEqual({ success: true, error: null });
    expect(mocks.post).toHaveBeenCalledWith(
      '/api/v1/users/me/change-email',
      { new_email: 'new@example.com', current_password: 'Old-pass1!' },
      { throwOnUnauthorized: true },
    );
  });

  it('explains an address reserved by an invitation', async () => {
    mocks.post.mockRejectedValue(new Error('email_reserved_by_invitation'));
    expect((await changeEmailNowAction(STATE, form(fields))).error).toBe(
      'That address is reserved by a pending invitation.',
    );
  });

  it('requires the current password', async () => {
    const result = await changeEmailNowAction(STATE, form({ newEmail: 'new@example.com', currentPassword: '' }));
    expect(result.success).toBe(false);
    expect(mocks.post).not.toHaveBeenCalled();
  });
});

describe('deleteAccountAction', () => {
  it('sends no body without a password (cloud)', async () => {
    mocks.del.mockResolvedValue({});
    await expect(deleteAccountAction()).rejects.toThrow('NEXT_REDIRECT /authentication/login');
    expect(mocks.del).toHaveBeenCalledWith('/api/v1/users/me');
  });

  it('sends the password and maps password_required (community)', async () => {
    mocks.del.mockRejectedValue(new Error('password_required'));
    const result = await deleteAccountAction('secret');
    expect(mocks.del).toHaveBeenCalledWith('/api/v1/users/me', { body: { password: 'secret' }, throwOnUnauthorized: true });
    expect(result.error).toBe('Your account has no password; ask your administrator for a reset link.');
  });
});
