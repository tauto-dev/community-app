// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';
import { getSession } from '@/lib/auth/session';
import { getRuns } from '@/server/services/api.service';
import { refreshRunsTable } from './table-refresh.actions';

vi.mock('@/lib/auth/session', () => ({ getSession: vi.fn() }));
vi.mock('@/server/services/api.service', () => ({ getRuns: vi.fn() }));
beforeEach(() => vi.clearAllMocks());

it('requires authentication before reading tenant data', async () => {
  vi.mocked(getSession).mockResolvedValue({ isAuthenticated: false, token: undefined, expiration: undefined, username: undefined });
  await expect(refreshRunsTable('alpha', {})).rejects.toThrow('Not authenticated');
  expect(getRuns).not.toHaveBeenCalled();
});

it('forwards namespace and the exact pagination/filter/sort query and awaits data', async () => {
  vi.mocked(getSession).mockResolvedValue({ isAuthenticated: true, token: undefined, expiration: undefined, username: undefined });
  let resolve!: (value: Awaited<ReturnType<typeof getRuns>>) => void;
  vi.mocked(getRuns).mockReturnValue(new Promise((yes) => { resolve = yes; }));
  const query = { page: 3, page_size: 10, search: 'test', status: 'running', sort_by: 'name', order: 'asc' as const };
  let completed = false;
  const request = refreshRunsTable('alpha', query).then((data) => { completed = true; return data; });
  await Promise.resolve();
  expect(completed).toBe(false);
  expect(getRuns).toHaveBeenCalledWith('alpha', query);
  const data = { items: [], meta: { page: 3, page_size: 10, total_count: 50 } };
  resolve(data);
  await expect(request).resolves.toBe(data);
});
