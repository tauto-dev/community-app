import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { useVersionHistoryData, VERSION_DETAIL_LIMIT } from './useVersionHistoryData';
import { fetchVersionDetail, fetchVersions } from '@/server/actions/version.actions';
import { toast } from '@/lib/notifications';
import type { ResourceVersion } from '@/types/entities';

vi.mock('@/server/actions/version.actions', () => ({ fetchVersions: vi.fn(), fetchVersionDetail: vi.fn() }));
vi.mock('@/lib/notifications', () => ({ toast: { error: vi.fn() } }));
const version = (revision: number): ResourceVersion => ({
  id: revision, revision, action: 'update', changed_by: 'test', changed_at: '', snapshot: { revision },
});
const list = (revision: number) => ({
  success: true as const,
  data: { versions: [version(revision)], total_count: 100, current_revision: revision, can_restore: true },
});
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((yes) => { resolve = yes; });
  return { promise, resolve };
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(fetchVersions).mockResolvedValue(list(1));
  vi.mocked(fetchVersionDetail).mockImplementation(async (_group, _name, revision) =>
    ({ success: true, data: { version: version(revision) } }));
});

it('retains exactly the bounded working set including the active comparison under churn', async () => {
  const { result } = renderHook(() => useVersionHistoryData('alpha', 'host', 'hosts', true));
  await waitFor(() => expect(result.current.loading).toBe(false));
  await act(async () => { await result.current.openCompare(1); });
  for (let revision = 2; revision <= 100; revision++) {
    await act(async () => { await result.current.ensureRevisionDetail(revision); });
  }
  expect(fetchVersionDetail).toHaveBeenCalledTimes(100);
  await act(async () => {
    await result.current.ensureRevisionDetail(1);
    for (let revision = 102 - VERSION_DETAIL_LIMIT; revision <= 100; revision++) {
      await result.current.ensureRevisionDetail(revision);
    }
  });
  expect(fetchVersionDetail).toHaveBeenCalledTimes(100);
  expect(result.current.selectedVersion?.revision).toBe(1);
  await act(async () => { await result.current.ensureRevisionDetail(101 - VERSION_DETAIL_LIMIT); });
  expect(fetchVersionDetail).toHaveBeenCalledTimes(101);
});

it('rejects older same-scope list refreshes arriving last', async () => {
  const pending = deferred<Awaited<ReturnType<typeof fetchVersions>>>();
  vi.mocked(fetchVersions).mockReturnValueOnce(pending.promise).mockResolvedValue(list(2));
  const { result } = renderHook(() => useVersionHistoryData('alpha', 'host', 'hosts', true));
  await act(async () => { await result.current.loadVersions(); });
  expect(result.current.currentRevision).toBe(2);
  await act(async () => { pending.resolve(list(1)); });
  expect(result.current.currentRevision).toBe(2);
});

it('bounds pending detail requests as well as resolved snapshots', async () => {
  const pending = deferred<Awaited<ReturnType<typeof fetchVersionDetail>>>();
  vi.mocked(fetchVersionDetail).mockReturnValue(pending.promise);
  const { result } = renderHook(() => useVersionHistoryData('alpha', 'host', 'hosts', true));
  await waitFor(() => expect(result.current.loading).toBe(false));
  const requests: Promise<unknown>[] = [];
  act(() => {
    for (let revision = 1; revision <= 100; revision++) requests.push(result.current.ensureRevisionDetail(revision));
  });
  expect(fetchVersionDetail).toHaveBeenCalledTimes(VERSION_DETAIL_LIMIT);
  await act(async () => {
    pending.resolve({ success: true, data: { version: version(1) } });
    await Promise.all(requests);
  });
});

it('does not replace a newer comparison with a late response', async () => {
  const pending = deferred<Awaited<ReturnType<typeof fetchVersionDetail>>>();
  vi.mocked(fetchVersionDetail).mockReturnValueOnce(pending.promise);
  const { result } = renderHook(() => useVersionHistoryData('alpha', 'host', 'hosts', true));
  await waitFor(() => expect(result.current.loading).toBe(false));
  let old!: Promise<void>;
  act(() => { old = result.current.openCompare(1); });
  await act(async () => { await result.current.openCompare(2); });
  await act(async () => {
    pending.resolve({ success: true, data: { version: version(1) } });
    await old;
  });
  expect(result.current.selectedVersion?.revision).toBe(2);
});

it('does not reopen pending admission when a resource changes', async () => {
  const pending = deferred<Awaited<ReturnType<typeof fetchVersionDetail>>>();
  vi.mocked(fetchVersionDetail).mockReturnValue(pending.promise);
  const { result, rerender } = renderHook(({ namespace }) =>
    useVersionHistoryData(namespace, 'host', 'hosts', true), { initialProps: { namespace: 'alpha' } });
  await waitFor(() => expect(result.current.loading).toBe(false));
  const requests: Promise<unknown>[] = [];
  act(() => {
    for (let revision = 1; revision <= VERSION_DETAIL_LIMIT; revision++) {
      requests.push(result.current.ensureRevisionDetail(revision));
    }
  });
  rerender({ namespace: 'beta' });
  act(() => { requests.push(result.current.openCompare(1)); });
  expect(fetchVersionDetail).toHaveBeenCalledTimes(VERSION_DETAIL_LIMIT);
  await act(async () => {
    pending.resolve({ success: true, data: { version: version(1) } });
    await Promise.all(requests);
  });
  expect(result.current.selectedVersion).toBeUndefined();
  await act(async () => { await result.current.openCompare(1); });
  expect(fetchVersionDetail).toHaveBeenCalledTimes(VERSION_DETAIL_LIMIT + 1);
});

it('drops unmounted errors and retries failed details without caching failures', async () => {
  vi.mocked(fetchVersionDetail).mockResolvedValueOnce({ success: false, error: 'offline' });
  const { result, unmount } = renderHook(() => useVersionHistoryData('alpha', 'host', 'hosts', true));
  await waitFor(() => expect(result.current.loading).toBe(false));
  await act(async () => { await result.current.openCompare(1); });
  expect(result.current.selectedVersion).toBeUndefined();
  await act(async () => { await result.current.openCompare(1); });
  expect(result.current.selectedVersion?.revision).toBe(1);
  const pending = deferred<Awaited<ReturnType<typeof fetchVersionDetail>>>();
  vi.mocked(fetchVersionDetail).mockReturnValueOnce(pending.promise);
  let request!: Promise<void>;
  act(() => { request = result.current.openCompare(2); });
  unmount();
  vi.mocked(toast.error).mockClear();
  await act(async () => {
    pending.resolve({ success: false, error: 'late error' });
    await request;
  });
  expect(toast.error).not.toHaveBeenCalled();
});

it('releases detail admission when dispatch itself throws', async () => {
  vi.mocked(fetchVersionDetail).mockImplementationOnce(() => { throw new Error('dispatch failed'); });
  const { result } = renderHook(() => useVersionHistoryData('alpha', 'host', 'hosts', true));
  await waitFor(() => expect(result.current.loading).toBe(false));
  await act(async () => { await result.current.openCompare(1); });
  await act(async () => { await result.current.openCompare(1); });
  expect(fetchVersionDetail).toHaveBeenCalledTimes(2);
  expect(result.current.selectedVersion?.revision).toBe(1);
});
