import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FINAL_LOG_REFRESH_DELAYS_MS, useFinalLogRefresh } from './useFinalLogRefresh';

describe('useFinalLogRefresh', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => ({ logs: 'final line', status: 'cancelled' }) })),
    );
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('refetches the output after a watched run ends, so late-captured lines show without a reload', async () => {
    const onLogs = vi.fn();
    const { rerender } = renderHook(
      ({ live }) => useFinalLogRefresh('tenant', 'run-1', live, onLogs),
      { initialProps: { live: true } },
    );
    rerender({ live: false });

    await vi.advanceTimersByTimeAsync(Math.max(...FINAL_LOG_REFRESH_DELAYS_MS));
    expect(fetch).toHaveBeenCalledTimes(FINAL_LOG_REFRESH_DELAYS_MS.length);
    expect(onLogs).toHaveBeenLastCalledWith({ logs: 'final line', status: 'cancelled' });
  });

  it('does nothing for a run that was already finished when opened', async () => {
    renderHook(() => useFinalLogRefresh('tenant', 'run-1', false, vi.fn()));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetch).not.toHaveBeenCalled();
  });
});
