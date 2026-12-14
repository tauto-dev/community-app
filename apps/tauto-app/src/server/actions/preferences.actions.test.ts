// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';
import type { Accent } from '@tauto/ui/tokens';
import { getSession } from '@/lib/auth/session';
import { rootApi } from '@/lib/api/fetcher';
import { revalidateTag } from '@/lib/cache/revalidate';
import { saveAccentAction } from './preferences.actions';

vi.mock('@/lib/auth/session', () => ({ getSession: vi.fn() }));
vi.mock('@/lib/cache/revalidate', () => ({ revalidateTag: vi.fn() }));
vi.mock('@/lib/api/fetcher', () => ({ rootApi: { put: vi.fn() } }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getSession).mockResolvedValue({ isAuthenticated: true, token: undefined, expiration: undefined, username: undefined });
  vi.mocked(rootApi.put).mockResolvedValue({ res: {}, error: '', message: '', code: 200 } as never);
});

it('saves the accent on the account and refreshes the cached preferences', async () => {
  await expect(saveAccentAction('ultraviolet')).resolves.toEqual({ success: true });

  expect(rootApi.put).toHaveBeenCalledWith('/api/v1/users/me/preferences/accent', { accent: 'ultraviolet' }, { json: true });
  expect(revalidateTag).toHaveBeenCalledWith('user-preferences');
});

it('rejects an unknown accent without calling the API', async () => {
  const result = await saveAccentAction('pink' as Accent);

  expect(result.success).toBe(false);
  expect(rootApi.put).not.toHaveBeenCalled();
});

it('refuses when signed out', async () => {
  vi.mocked(getSession).mockResolvedValue({ isAuthenticated: false, token: undefined, expiration: undefined, username: undefined });

  await expect(saveAccentAction('ocean')).resolves.toEqual({ success: false, error: 'Not authenticated' });
  expect(rootApi.put).not.toHaveBeenCalled();
});

it('reports an API failure', async () => {
  vi.mocked(rootApi.put).mockRejectedValue(new Error('boom'));

  await expect(saveAccentAction('ocean')).resolves.toEqual({ success: false, error: 'boom' });
});
