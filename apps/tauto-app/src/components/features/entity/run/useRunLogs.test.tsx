/**
 * Regression tests for bounded run-log polling and run snapshot refresh.
 *
 * `onRunRefresh` awaits a data-only run snapshot action. Polls request it only
 * on status transitions or while the execution start time is still unknown.
 */
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useRunLogs } from './useRunLogs';
import type { Run } from '@/types';

const POLL_INTERVAL = 2000;

function makeRun(overrides: Partial<Run> = {}): Run {
  return {
    name: 'run-1',
    status: 'running',
    runnedAt: '2026-01-01T00:00:00Z',
    started_at: '2026-01-01T00:00:01Z',
    stackTrace: '',
    ...overrides,
  } as Run;
}

/** Every poll returns this status until a test swaps it out. */
let polledStatus: string;

function fetchMock() {
  return fetch as unknown as ReturnType<typeof vi.fn>;
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  polledStatus = 'running';
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ status: polledStatus, logs: '', log_source: 'db' }),
    })),
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('useRunLogs — Server Component refresh gating', () => {
  it('bounds initial logs before parsing or rendering', () => {
    const { result } = renderHook(() => useRunLogs({
      namespace: 'ns',
      run: makeRun({ status: 'succeeded', stackTrace: 'x\n'.repeat(100_000) }),
      pollInterval: POLL_INTERVAL,
    }));
    expect(result.current.containerParsedLines.length).toBeLessThanOrEqual(2000);
    expect(result.current.logsTruncated).toBe(true);
  });

  it('aborts a pending log fetch when the viewer unmounts', async () => {
    let requestSignal: AbortSignal | undefined;
    vi.stubGlobal('fetch', vi.fn((_url: string, options: RequestInit) => {
      requestSignal = options.signal ?? undefined;
      return new Promise(() => {});
    }));
    const { unmount } = renderHook(() => useRunLogs({
      namespace: 'ns', run: makeRun(), pollInterval: POLL_INTERVAL,
    }));
    await waitFor(() => expect(fetchMock()).toHaveBeenCalledTimes(1));
    unmount();
    expect(requestSignal?.aborted).toBe(true);
  });

  it('keeps one request through 100 slow polling ticks without replaying them', async () => {
    let finish: (response: Response) => void = () => {};
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((resolve) => { finish = resolve; })));
    const { result } = renderHook(() => useRunLogs({
      namespace: 'ns', run: makeRun(), pollInterval: 100,
    }));
    await act(async () => { await vi.advanceTimersByTimeAsync(10_000); });
    expect(fetchMock()).toHaveBeenCalledTimes(1);
    await act(async () => {
      finish(new Response(JSON.stringify({ status: 'running', logs: 'latest' })));
    });
    expect(result.current.containerLogs).toBe('latest');
    expect(fetchMock()).toHaveBeenCalledTimes(1);
  });

  it('allows retry when the final run snapshot fails to refresh', async () => {
    polledStatus = 'succeeded';
    const onRunRefresh = vi.fn().mockRejectedValueOnce(new Error('Snapshot unavailable')).mockResolvedValue(undefined);
    const { result } = renderHook(() => useRunLogs({
      namespace: 'ns', run: makeRun(), pollInterval: POLL_INTERVAL, onRunRefresh,
    }));
    await waitFor(() => expect(result.current.pollingError).toBe('Snapshot unavailable'));
    await act(async () => { await result.current.fetchLiveState(); });
    expect(onRunRefresh).toHaveBeenCalledTimes(2);
    expect(result.current.pollingError).toBeNull();
  });

  it('replaces bounded source windows across repeated oversized polls', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => ({
        status: 'running',
        logs: '',
        truncated: true,
        log_parts: {
          container: 'x'.repeat(400_000),
          cluster: 'event\n'.repeat(4000),
          sidecar: 'vpn\n'.repeat(4000),
        },
      }),
    })));
    const { result } = renderHook(() => useRunLogs({
      namespace: 'ns', run: makeRun(), pollInterval: POLL_INTERVAL,
    }));
    await waitFor(() => expect(result.current.logsTruncated).toBe(true));
    for (let poll = 0; poll < 20; poll++) {
      await act(async () => { await vi.advanceTimersByTimeAsync(POLL_INTERVAL); });
      for (const text of [result.current.containerLogs, result.current.clusterLogs, result.current.sidecarLogs]) {
        expect(new TextEncoder().encode(text).length).toBeLessThanOrEqual(256 * 1024);
        expect(text.split('\n').length).toBeLessThanOrEqual(2000);
      }
    }
  });

  it('does not refresh the RSC tree while the status is unchanged', async () => {
    const onRunRefresh = vi.fn();

    renderHook(() =>
      useRunLogs({ namespace: 'ns', run: makeRun(), pollInterval: POLL_INTERVAL, onRunRefresh }),
    );

    // Mount fires an immediate poll; wait for it to settle.
    await waitFor(() => expect(fetchMock()).toHaveBeenCalledTimes(1));

    // Three further ticks, all reporting the same 'running' status.
    for (let i = 0; i < 3; i++) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(POLL_INTERVAL);
      });
    }

    expect(fetchMock()).toHaveBeenCalledTimes(4);
    expect(onRunRefresh).not.toHaveBeenCalled();
  });

  it('refreshes once when the status actually transitions', async () => {
    const onRunRefresh = vi.fn();

    renderHook(() =>
      useRunLogs({
        // Starts pending, so the first observed 'running' is a real transition.
        namespace: 'ns',
        run: makeRun({ status: 'pending' }),
        pollInterval: POLL_INTERVAL,
        onRunRefresh,
      }),
    );

    await waitFor(() => expect(onRunRefresh).toHaveBeenCalledTimes(1));
    expect(onRunRefresh).toHaveBeenCalledWith(false);

    // Steady state at the new status must not refresh again.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_INTERVAL);
    });
    expect(onRunRefresh).toHaveBeenCalledTimes(1);
  });

  it('still refreshes each tick while started_at is unknown', async () => {
    // started_at arrives only on the Server Component's Run, never in the poll
    // response, so the pending -> running split cannot repaint without a
    // refresh. Until it lands we keep refreshing on purpose.
    const onRunRefresh = vi.fn();

    renderHook(() =>
      useRunLogs({
        namespace: 'ns',
        run: makeRun({ started_at: undefined }),
        pollInterval: POLL_INTERVAL,
        onRunRefresh,
      }),
    );

    await waitFor(() => expect(onRunRefresh).toHaveBeenCalledTimes(1));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_INTERVAL);
    });

    expect(onRunRefresh).toHaveBeenCalledTimes(2);
  });

  it('fires exactly one terminal refresh and then stops polling', async () => {
    const onRunRefresh = vi.fn();

    renderHook(() =>
      useRunLogs({ namespace: 'ns', run: makeRun(), pollInterval: POLL_INTERVAL, onRunRefresh }),
    );

    await waitFor(() => expect(fetchMock()).toHaveBeenCalledTimes(1));
    expect(onRunRefresh).not.toHaveBeenCalled();

    polledStatus = 'succeeded';
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_INTERVAL);
    });

    await waitFor(() => expect(onRunRefresh).toHaveBeenCalledWith(true));
    expect(onRunRefresh).toHaveBeenCalledTimes(1);

    const callsAtTerminal = fetchMock().mock.calls.length;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_INTERVAL * 3);
    });
    expect(fetchMock()).toHaveBeenCalledTimes(callsAtTerminal);
  });
});

describe('useRunLogs — polling hygiene', () => {
  it('does not poll while the tab is hidden, and catches up when it is shown again', async () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    renderHook(() => useRunLogs({ namespace: 'ns', run: makeRun(), pollInterval: POLL_INTERVAL }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_INTERVAL * 3);
    });
    expect(fetchMock()).not.toHaveBeenCalled();

    hidden.mockReturnValue(false);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await waitFor(() => expect(fetchMock()).toHaveBeenCalledTimes(1));
  });

  it('backs off when the log endpoint keeps failing', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) })));
    renderHook(() => useRunLogs({ namespace: 'ns', run: makeRun(), pollInterval: POLL_INTERVAL }));
    await waitFor(() => expect(fetchMock()).toHaveBeenCalledTimes(1));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_INTERVAL * 8);
    });

    // Nine ticks in all; without backoff that is nine requests.
    expect(fetchMock().mock.calls.length).toBeLessThanOrEqual(4);
  });

  it('stops polling when the run is gone or access is refused', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404, json: async () => ({}) })));
    const { result } = renderHook(() =>
      useRunLogs({ namespace: 'ns', run: makeRun(), pollInterval: POLL_INTERVAL }),
    );
    await waitFor(() => expect(fetchMock()).toHaveBeenCalledTimes(1));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_INTERVAL * 3);
    });

    expect(fetchMock()).toHaveBeenCalledTimes(1);
    expect(result.current.pollingError).toContain('404');
  });
});

describe('useRunLogs — live event stream', () => {
  class FakeEventSource {
    static CLOSED = 2;
    static last: FakeEventSource | null = null;
    readyState = 1;
    closed = false;
    listeners: Record<string, ((event: MessageEvent<string>) => void)[]> = {};
    constructor(public url: string) {
      FakeEventSource.last = this;
    }
    addEventListener(type: string, listener: (event: MessageEvent<string>) => void) {
      (this.listeners[type] ??= []).push(listener);
    }
    emit(type: string, data = '') {
      for (const listener of this.listeners[type] ?? []) listener({ data } as MessageEvent<string>);
    }
    close() {
      this.closed = true;
    }
  }

  beforeEach(() => {
    FakeEventSource.last = null;
    vi.stubGlobal('EventSource', FakeEventSource);
  });

  it('fetches on each event and closes the stream after a terminal one', async () => {
    renderHook(() => useRunLogs({ namespace: 'ns', run: makeRun(), pollInterval: POLL_INTERVAL }));
    const events = FakeEventSource.last!;
    expect(events.url).toBe('/api/v1/runs/run-1/logs/events?namespace=ns');
    await waitFor(() => expect(fetchMock()).toHaveBeenCalledTimes(1));
    await act(async () => events.emit('open'));

    await act(async () => events.emit('run_changed', 'running'));
    await waitFor(() => expect(fetchMock()).toHaveBeenCalledTimes(2));

    // While the stream is open the timer is only a slow safety net.
    const before = fetchMock().mock.calls.length;
    await act(async () => {
      vi.advanceTimersByTime(POLL_INTERVAL * 2);
    });
    expect(fetchMock().mock.calls.length).toBe(before);

    polledStatus = 'succeeded';
    await act(async () => events.emit('run_changed', 'succeeded'));
    await waitFor(() => expect(events.closed).toBe(true));
  });

  it('opens no stream for a finished run', () => {
    renderHook(() => useRunLogs({
      namespace: 'ns', run: makeRun({ status: 'failed' }), pollInterval: POLL_INTERVAL,
    }));
    expect(FakeEventSource.last).toBeNull();
  });
});
