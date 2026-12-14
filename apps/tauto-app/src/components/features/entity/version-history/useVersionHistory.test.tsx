import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useVersionHistory } from './useVersionHistory';
import { fetchVersionDetail, fetchVersions } from '@/server/actions/version.actions';
import type { ResourceVersion } from '@/types/entities';

vi.mock('@/server/actions/version.actions', () => ({
  fetchVersions: vi.fn(), fetchVersionDetail: vi.fn(), restoreVersion: vi.fn(),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock('@/lib/notifications', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('@mantine/modals', () => ({ modals: { openConfirmModal: vi.fn() } }));
vi.mock('@mantine/notifications', () => ({ notifications: { show: vi.fn(), hide: vi.fn() } }));

const props = { namespace: 'alpha', name: 'host', entityGroup: 'hosts', currentResource: {} };
const version = (revision: number, label = 'alpha') =>
  ({ id: revision, revision, action: 'update', changed_by: 'tester', changed_at: '', snapshot: { label } }) as ResourceVersion;
const list = (revision = 1) => ({
  success: true as const,
  data: { versions: [version(revision)], total_count: 200, current_revision: revision, can_restore: true },
});
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((yes) => { resolve = yes; });
  return { promise, resolve };
}

describe('version history working set', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchVersions).mockResolvedValue(list());
    vi.mocked(fetchVersionDetail).mockImplementation(async (_group, _name, revision, namespace) =>
      ({ success: true, data: { version: version(revision, namespace) } }));
  });

  it('evicts old snapshots through 100 compare/list-refresh cycles and refetches historical revisions', async () => {
    const { result } = renderHook(() => useVersionHistory(props));
    await waitFor(() => expect(result.current.loading).toBe(false));
    for (let revision = 1; revision <= 100; revision++) {
      await act(async () => {
        await result.current.openCompare(revision);
        result.current.setDrawerOpened(false);
        await result.current.loadVersions();
      });
    }
    await act(async () => { await result.current.openCompare(1); });
    expect(fetchVersionDetail).toHaveBeenCalledTimes(101);
    expect(result.current.selectedSnapshot).toEqual({ label: 'alpha' });
  });

  it.each(['namespace', 'name', 'entityGroup'] as const)('clears resource state and rejects stale detail on %s change', async (key) => {
    const pending = deferred<Awaited<ReturnType<typeof fetchVersionDetail>>>();
    vi.mocked(fetchVersionDetail).mockReturnValueOnce(pending.promise);
    const { result, rerender } = renderHook((input) => useVersionHistory(input), { initialProps: props });
    await waitFor(() => expect(result.current.loading).toBe(false));
    let comparison!: Promise<void>;
    act(() => { comparison = result.current.openCompare(1); });
    rerender({ ...props, [key]: key === 'entityGroup' ? 'projects' : 'beta' });
    expect(result.current.drawerOpened).toBe(false);
    expect(result.current.comparingRevision).toBeNull();
    await act(async () => {
      pending.resolve({ success: true, data: { version: version(1, 'old') } });
      await comparison;
    });
    await act(async () => { await result.current.openCompare(1); });
    expect(fetchVersionDetail).toHaveBeenCalledTimes(2);
    expect(result.current.selectedSnapshot).not.toEqual({ label: 'old' });
  });

  it('rejects stale list responses across scope changes', async () => {
    const pending = deferred<Awaited<ReturnType<typeof fetchVersions>>>();
    vi.mocked(fetchVersions).mockReturnValueOnce(pending.promise).mockResolvedValue(list(99));
    const { result, rerender } = renderHook((input) => useVersionHistory(input), { initialProps: props });
    rerender({ ...props, namespace: 'beta' });
    await waitFor(() => expect(result.current.versions[0]?.revision).toBe(99));
    await act(async () => { pending.resolve(list(1)); });
    expect(result.current.versions[0]?.revision).toBe(99);
  });

  it('deduplicates requests for the same pending revision', async () => {
    const pending = deferred<Awaited<ReturnType<typeof fetchVersionDetail>>>();
    vi.mocked(fetchVersionDetail).mockReturnValue(pending.promise);
    const { result } = renderHook(() => useVersionHistory(props));
    await waitFor(() => expect(result.current.loading).toBe(false));
    let first!: Promise<void>;
    let second!: Promise<void>;
    act(() => {
      first = result.current.openCompare(1);
      second = result.current.openCompare(1);
    });
    expect(fetchVersionDetail).toHaveBeenCalledTimes(1);
    await act(async () => {
      pending.resolve({ success: true, data: { version: version(1) } });
      await Promise.all([first, second]);
    });
  });

  it('can navigate beyond the first 20 revisions without retaining every page', async () => {
    vi.mocked(fetchVersions).mockImplementation(async (_group, _name, _namespace, page = 1) => list(page));
    const { result } = renderHook(() => useVersionHistory(props));
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => { result.current.setPage(5); });
    await waitFor(() => expect(result.current.versions[0]?.revision).toBe(5));
    expect(result.current.versions).toHaveLength(1);
    expect(fetchVersions).toHaveBeenLastCalledWith('hosts', 'host', 'alpha', 5, 20);
  });
});
