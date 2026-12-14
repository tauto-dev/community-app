import { act, renderHook } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { useRunSnapshot } from './useRunSnapshot';
import { fetchRunSnapshot } from '@/server/actions/run-snapshot.actions';
import { refreshBillingDataAction } from '@/edition/run';
import { clientLogger } from '@/lib/logger/client';
import type { Run } from '@/types';

vi.mock('@/server/actions/run-snapshot.actions', () => ({ fetchRunSnapshot: vi.fn() }));
vi.mock('@/edition/run', () => ({ refreshBillingDataAction: vi.fn() }));
vi.mock('@/lib/logger/client', () => ({ clientLogger: { warn: vi.fn() } }));
const initial = {
  id: 1, name: 'run-a', status: 'running', play: 'play', runnedBy: 'test', runnedAt: '',
} as Run;
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(fetchRunSnapshot).mockResolvedValue({ ...initial, started_at: 'now' });
  vi.mocked(refreshBillingDataAction).mockResolvedValue(undefined);
});

it('shares one held data action across 100 refresh calls', async () => {
  const pending = deferred<Run>();
  vi.mocked(fetchRunSnapshot).mockReturnValue(pending.promise);
  const { result } = renderHook(() => useRunSnapshot('alpha', initial, false));
  let requests!: Promise<void>[];
  act(() => { requests = Array.from({ length: 100 }, () => result.current.refreshRun(false)); });
  expect(fetchRunSnapshot).toHaveBeenCalledTimes(1);
  expect(new Set(requests).size).toBe(1);
  expect(result.current.run).toBe(initial);
  const fresh = { ...initial, started_at: 'now' };
  await act(async () => { pending.resolve(fresh); await Promise.all(requests); });
  expect(result.current.run).toBe(fresh);
  expect(fetchRunSnapshot).toHaveBeenCalledWith('alpha', 'run-a');
  expect(refreshBillingDataAction).not.toHaveBeenCalled();
});

it('honors a terminal caller joining a nonterminal refresh and awaits billing before publishing', async () => {
  const pending = deferred<Run>();
  const billing = deferred<void>();
  vi.mocked(fetchRunSnapshot).mockReturnValue(pending.promise);
  vi.mocked(refreshBillingDataAction).mockReturnValue(billing.promise);
  const { result } = renderHook(() => useRunSnapshot('alpha', initial, true));
  let request!: Promise<void>;
  act(() => {
    request = result.current.refreshRun(false);
    expect(result.current.refreshRun(true)).toBe(request);
  });
  await act(async () => { pending.resolve({ ...initial, status: 'succeeded' }); });
  expect(refreshBillingDataAction).toHaveBeenCalledExactlyOnceWith('alpha');
  expect(result.current.run).toBe(initial);
  await act(async () => { billing.resolve(); await request; });
  expect(result.current.run.status).toBe('succeeded');
});

it('warns on billing invalidation failure but still publishes the fresh run', async () => {
  vi.mocked(refreshBillingDataAction).mockRejectedValue(new Error('offline'));
  const { result } = renderHook(() => useRunSnapshot('alpha', initial, true));
  await act(async () => { await result.current.refreshRun(true); });
  expect(clientLogger.warn).toHaveBeenCalledWith(
    'billing cache refresh failed after run completion', { error: 'Error: offline' },
  );
  expect(result.current.run.started_at).toBe('now');
});

it.each(['namespace', 'name', 'props'] as const)('ignores stale completion after %s changes and syncs server props', async (change) => {
  const pending = deferred<Run>();
  vi.mocked(fetchRunSnapshot).mockReturnValueOnce(pending.promise);
  const { result, rerender } = renderHook(({ namespace, run }) =>
    useRunSnapshot(namespace, run, true), { initialProps: { namespace: 'alpha', run: initial } });
  let request!: Promise<void>;
  act(() => { request = result.current.refreshRun(true); });
  const next = { ...initial, name: change === 'name' ? 'run-b' : initial.name, started_at: 'new props' };
  rerender({ namespace: change === 'namespace' ? 'beta' : 'alpha', run: next });
  expect(result.current.run).toBe(next);
  await act(async () => { pending.resolve({ ...initial, started_at: 'stale' }); await request; });
  expect(result.current.run).toBe(next);
  expect(refreshBillingDataAction).not.toHaveBeenCalled();
});

it('ignores unmounted completion and releases admission on action failure', async () => {
  vi.mocked(fetchRunSnapshot).mockRejectedValueOnce(new Error('offline'));
  const { result, unmount } = renderHook(() => useRunSnapshot('alpha', initial, true));
  await act(async () => { await expect(result.current.refreshRun(false)).rejects.toThrow('offline'); });
  await act(async () => { await result.current.refreshRun(false); });
  expect(result.current.run.started_at).toBe('now');
  const pending = deferred<Run>();
  vi.mocked(fetchRunSnapshot).mockReturnValueOnce(pending.promise);
  let request!: Promise<void>;
  act(() => { request = result.current.refreshRun(true); });
  unmount();
  await act(async () => { pending.resolve({ ...initial, status: 'failed' }); await request; });
  expect(refreshBillingDataAction).not.toHaveBeenCalled();
});
