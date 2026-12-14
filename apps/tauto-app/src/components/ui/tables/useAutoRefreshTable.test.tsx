import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTO_REFRESH_INTERVAL_MS, useAutoRefreshTable } from './useAutoRefreshTable';
import { clientLogger } from '@/lib/logger/client';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/lib/logger/client', () => ({ clientLogger: { warn: vi.fn() } }));

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

describe('table refresh admission', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
  });
  afterEach(() => vi.useRealTimers());

  it('coalesces 100 pending ticks into one follow-up, never a router refresh backlog', async () => {
    const first = deferred<boolean>();
    const second = deferred<boolean>();
    const refresh = vi.fn().mockReturnValueOnce(first.promise).mockReturnValue(second.promise);
    renderHook(() => useAutoRefreshTable({ enabled: true, statuses: ['running'], refresh, scopeKey: 'a' }));
    await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS * 101); });
    expect(refresh).toHaveBeenCalledTimes(1);
    await act(async () => { first.resolve(true); });
    expect(refresh).toHaveBeenCalledTimes(2);
    await act(async () => { second.resolve(false); vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS * 100); });
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('drops pending intent while hidden and catches up on return', async () => {
    const first = deferred<boolean>();
    const refresh = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValue(true);
    renderHook(() => useAutoRefreshTable({ enabled: true, statuses: ['pending'], refresh, scopeKey: 'a' }));
    await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS * 100); });
    act(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await act(async () => { first.resolve(true); });
    expect(refresh).toHaveBeenCalledTimes(1);
    act(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('keeps admission closed across scope switches and aborts stale delivery', async () => {
    const first = deferred<boolean>();
    const refresh = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValue(true);
    const { rerender, unmount } = renderHook(({ scopeKey }) =>
      useAutoRefreshTable({ enabled: true, statuses: ['running'], refresh, scopeKey }),
    { initialProps: { scopeKey: 'a' } });
    await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS); });
    const signal = refresh.mock.calls[0]![0] as AbortSignal;
    rerender({ scopeKey: 'b' });
    expect(signal.aborted).toBe(true);
    await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS * 100); });
    expect(refresh).toHaveBeenCalledTimes(1);
    await act(async () => { first.resolve(true); });
    expect(refresh).toHaveBeenCalledTimes(2);
    unmount();
    await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS * 100); });
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('recovers from rejection and stops on terminal props', async () => {
    const first = deferred<boolean>();
    const refresh = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValue(true);
    const { rerender } = renderHook(({ statuses }) =>
      useAutoRefreshTable({ enabled: true, statuses, refresh, scopeKey: 'a' }),
    { initialProps: { statuses: ['running'] } });
    await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS); first.reject(new Error('offline')); });
    expect(clientLogger.warn).toHaveBeenCalledExactlyOnceWith(
      'table refresh failed; keeping current rows', { error: 'Error: offline' },
    );
    await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS); });
    expect(refresh).toHaveBeenCalledTimes(2);
    expect(clientLogger.warn).toHaveBeenCalledTimes(1);
    rerender({ statuses: ['connection_error', 'succeeded'] });
    await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS * 100); });
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('suppresses failures delivered after the request scope was aborted', async () => {
    const first = deferred<boolean>();
    const refresh = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValue(true);
    const { rerender } = renderHook(({ scopeKey }) =>
      useAutoRefreshTable({ enabled: true, statuses: ['running'], refresh, scopeKey }),
    { initialProps: { scopeKey: 'a' } });
    await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS); });
    rerender({ scopeKey: 'b' });
    await act(async () => { first.reject(new Error('cancelled old scope')); });
    expect(clientLogger.warn).not.toHaveBeenCalled();
    await act(async () => { vi.advanceTimersByTime(AUTO_REFRESH_INTERVAL_MS); });
    expect(refresh).toHaveBeenCalledTimes(2);
  });
});
