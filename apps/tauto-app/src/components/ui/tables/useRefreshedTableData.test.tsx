import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useRefreshedTableData } from './useRefreshedTableData';
import { AUTO_REFRESH_INTERVAL_MS } from './useAutoRefreshTable';
import type { TableRefreshData } from '@/types/table-refresh.types';
import { clientLogger } from '@/lib/logger/client';

vi.mock('@/lib/logger/client', () => ({ clientLogger: { warn: vi.fn() } }));

type Row = { id: number; status: string };
const rows: Row[] = [{ id: 1, status: 'running' }];
function deferred() {
  let resolve!: (value: TableRefreshData<Row>) => void;
  const promise = new Promise<TableRefreshData<Row>>((yes) => { resolve = yes; });
  return { promise, resolve };
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  Object.defineProperty(document, 'hidden', { configurable: true, value: false });
});
afterEach(() => vi.useRealTimers());

it('keeps initial data pending, replaces rows/metadata on completion and stops terminal polling', async () => {
  const pending = deferred();
  const refresh = vi.fn(() => pending.promise);
  const { result } = renderHook(() => useRefreshedTableData(rows, undefined, refresh, true));
  await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS * 101); });
  expect(result.current.entities).toBe(rows);
  expect(refresh).toHaveBeenCalledTimes(1);
  const terminal = [{ id: 1, status: 'succeeded' }];
  const meta = { total_count: 1, page: 2, page_size: 10 };
  await act(async () => { pending.resolve({ items: terminal, meta }); });
  expect(result.current.entities).toBe(terminal);
  expect(result.current.meta).toBe(meta);
  expect(result.current.isLive).toBe(false);
  await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS * 100); });
  expect(refresh).toHaveBeenCalledTimes(1);
});

it('discards stale scope delivery, retains only one action across navigation', async () => {
  const pending = deferred();
  const oldRefresh = vi.fn(() => pending.promise);
  const newPending = deferred();
  const newRefresh = vi.fn(() => newPending.promise);
  const { result, rerender } = renderHook(({ source, refresh }) =>
    useRefreshedTableData(source, undefined, refresh, true),
  { initialProps: { source: rows, refresh: oldRefresh } });
  await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS); });
  const nextRows = [{ id: 2, status: 'running' }];
  rerender({ source: nextRows, refresh: newRefresh });
  expect(result.current.entities).toBe(nextRows);
  await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS * 100); });
  expect(newRefresh).not.toHaveBeenCalled();
  await act(async () => { pending.resolve({ items: [{ id: 1, status: 'failed' }] }); });
  expect(result.current.entities).toBe(nextRows);
  expect(newRefresh).toHaveBeenCalledTimes(1);
  await act(async () => { newPending.resolve({ items: [{ id: 2, status: 'succeeded' }] }); });
  expect(result.current.entities[0]).toEqual({ id: 2, status: 'succeeded' });
});

it('replaces polled data with new server props after a mutation', async () => {
  const refresh = vi.fn().mockResolvedValue({ items: [{ id: 1, status: 'pending' }] });
  const { result, rerender } = renderHook(({ source }) =>
    useRefreshedTableData(source, undefined, refresh, true), { initialProps: { source: rows } });
  await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS); });
  expect(result.current.entities[0]!.status).toBe('pending');
  const serverRows = [{ id: 1, status: 'cancelled' }];
  rerender({ source: serverRows });
  expect(result.current.entities).toBe(serverRows);
  expect(result.current.isLive).toBe(false);
});

it('retains current rows on refresh failure, warns once, and retries successfully', async () => {
  const updated = [{ id: 1, status: 'pending' }];
  const terminal = [{ id: 1, status: 'succeeded' }];
  const refresh = vi.fn()
    .mockResolvedValueOnce({ items: updated })
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce({ items: terminal });
  const { result } = renderHook(() => useRefreshedTableData(rows, undefined, refresh, true));
  await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS); });
  expect(result.current.entities).toBe(updated);
  await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS); });
  expect(result.current.entities).toBe(updated);
  expect(clientLogger.warn).toHaveBeenCalledTimes(1);
  await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS); });
  expect(result.current.entities).toBe(terminal);
  expect(refresh).toHaveBeenCalledTimes(3);
  expect(clientLogger.warn).toHaveBeenCalledTimes(1);
});
