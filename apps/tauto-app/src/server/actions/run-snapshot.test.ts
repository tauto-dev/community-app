// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';
import { getSession } from '@/lib/auth/session';
import { getRun } from '@/server/services/api.service';
import { fetchRunSnapshot } from './run-snapshot.actions';
import type { Run } from '@/types';

vi.mock('@/lib/auth/session', () => ({ getSession: vi.fn() }));
vi.mock('@/server/services/api.service', () => ({ getRun: vi.fn() }));
const session = { token: undefined, expiration: undefined, username: undefined, isAuthenticated: true };
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getSession).mockResolvedValue(session);
});

it('checks authentication before tenant access', async () => {
  vi.mocked(getSession).mockResolvedValue({ ...session, isAuthenticated: false });
  await expect(fetchRunSnapshot('alpha', 'run-a')).rejects.toThrow('Not authenticated');
  expect(getRun).not.toHaveBeenCalled();
});

it('awaits getRun with the exact namespace and resource name', async () => {
  let resolve!: (run: Run) => void;
  vi.mocked(getRun).mockReturnValue(new Promise((yes) => { resolve = yes; }));
  let completed = false;
  const request = fetchRunSnapshot('beta', 'run-b').then((run) => { completed = true; return run; });
  await Promise.resolve();
  expect(getRun).toHaveBeenCalledExactlyOnceWith('beta', 'run-b');
  expect(completed).toBe(false);
  const fresh = { id: 2, name: 'run-b', status: 'running' } as Run;
  resolve(fresh);
  await expect(request).resolves.toBe(fresh);
});
