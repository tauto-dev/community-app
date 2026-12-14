'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { parseUTCDate, extractLastTimestamp } from '@/lib/utils/helpers';
import { STATUS_META, STATUS_CSS_KEY } from '@/config/constants';
import {
  normalizeStatus,
  isTerminalStatus,
} from './log-utils';
import {
  classifyLines,
  classifyClusterLine,
} from './log-parser';
import { LogTab, LiveLogResponse, ParsedLine } from './types';
import type { Run, TerminationReason } from '@/types';
import { useLogWindow } from './useLogWindow';
import { useFinalLogRefresh } from './useFinalLogRefresh';
import { mergeAbortSignals } from '@/lib/utils/abort';

const POLL_FETCH_TIMEOUT_MS = 30_000;
// While the live event stream is open it triggers each fetch; the timer only
// backs it up, this many times slower (same as the topology canvas).
const SSE_SAFETY_NET_MULTIPLIER = 5;

interface UseRunLogsOptions {
  namespace: string;
  run: Run;
  pollInterval: number;
  /**
   * Refreshes the Server Component snapshot after the live-log endpoint
   * confirms a state change. `true` marks the single terminal refresh.
   */
  onRunRefresh?: (isTerminal: boolean) => Promise<void> | void;
}

/** How a status shows: badge colour, label and CSS key. */
function statusDisplay(status: string) {
  const { color, label } = STATUS_META[status] ?? { color: 'gray', label: status };
  return { statusColor: color, statusLabel: label, statusCssKey: STATUS_CSS_KEY[status] ?? 'unknown' };
}

/** The current phase (pending in the queue, running, or done) and how long it has lasted. */
function runPhase(run: UseRunLogsOptions['run'], isLive: boolean, elapsedMs: number, statusLabel: string) {
  const startedAtMs = run.started_at ? parseUTCDate(run.started_at).getTime() : null;
  const queueWaitMs = startedAtMs != null ? startedAtMs - parseUTCDate(run.runnedAt).getTime() : null;
  const isPending = isLive && startedAtMs == null;
  const phaseMs = isPending || queueWaitMs == null ? elapsedMs : Math.max(0, elapsedMs - queueWaitMs);
  const phaseLabel = isPending ? 'Pending' : isLive ? 'Running' : statusLabel;
  return { isPending, phaseMs, phaseLabel };
}

/**
 * Custom hook encapsulating all run-log state, polling, and derived data.
 */
export function useRunLogs({ namespace, run, pollInterval, onRunRefresh }: UseRunLogsOptions) {
  /* ── Core state ── */
  const [currentStatus, setCurrentStatus] = useState(() => normalizeStatus(run.status));
  const { containerLogs, clusterLogs, sidecarLogs, logsTruncated, hasTimeoutNotice, updateLogWindow } = useLogWindow(run);
  // Seeded from the server-rendered run, then refreshed by the poll that
  // first observes a terminal status — the reason banner appears with the
  // final log tail rather than waiting for a page refresh.
  const [terminationReason, setTerminationReason] = useState<TerminationReason | null>(
    () => run.termination_reason ?? null,
  );
  const [logSource, setLogSource] = useState<'db' | 'cluster' | 'container'>('db');
  const [isPollingEnabled, setIsPollingEnabled] = useState(!isTerminalStatus(run.status));
  const [search, setSearch] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pollingError, setPollingError] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState(() => {
    const startMs = parseUTCDate(run.runnedAt).getTime();
    if (isTerminalStatus(run.status) && run.stackTrace) {
      const lastTs = extractLastTimestamp(run.stackTrace);
      if (lastTs) return lastTs.getTime() - startMs;
    }
    // Deterministic initial value — matches SSR. Real elapsed time is set
    // client-side post-mount below, avoiding a hydration text mismatch.
    return 0;
  });
  const [isMutating, setIsMutating] = useState(false);
  const [activeTab, setActiveTab] = useState<LogTab>(() => {
    return clusterLogs && !containerLogs ? 'cluster' : 'container';
  });

  const containerViewportRef = useRef<HTMLDivElement>(null);
  const clusterViewportRef = useRef<HTMLDivElement>(null);
  const sidecarViewportRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fetchInFlightRef = useRef(false);
  const requestRef = useRef<AbortController | null>(null);
  const initialTerminalStatus = isTerminalStatus(run.status);
  const terminalRefreshCompleteRef = useRef<boolean>(initialTerminalStatus);
  // Last status we asked the Server Component to re-render for. Polling ticks
  // that observe no change must not call onRunRefresh — a refresh re-runs the
  // whole layout tree (namespaces, SSO status, permissions, billing notice),
  // which at a 2s interval was ~30 full RSC renders per minute per open run.
  const [initialStatus] = useState(() => normalizeStatus(run.status));
  const lastRefreshedStatusRef = useRef(initialStatus);
  // Once the user explicitly picks a tab, stop auto-deriving it from poll data.
  const userPinnedTabRef = useRef(false);
  useEffect(() => () => {
    requestRef.current?.abort();
  }, [namespace, run.name]);

  const selectTab = useCallback((tab: LogTab) => {
    userPinnedTabRef.current = true;
    setActiveTab(tab);
  }, []);

  /* ── Derived ── */
  const isLive = !isTerminalStatus(currentStatus);
  useFinalLogRefresh(namespace, run.name, isLive, updateLogWindow);
  const hasClusterLogs = Boolean(clusterLogs.trim());
  const hasContainerLogs = Boolean(containerLogs.trim());
  const hasSidecarLogs = Boolean(sidecarLogs.trim());
  const { statusColor, statusLabel, statusCssKey } = statusDisplay(currentStatus);

  /* ── Elapsed timer ── */
  useEffect(() => {
    if (!isLive) return;
    const tick = () => setElapsedMs(Date.now() - parseUTCDate(run.runnedAt).getTime());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [isLive, run.runnedAt]);

  /* ── Pending-vs-running split ──
   * elapsedMs blends queue wait and execution into one number. Split it
   * using only static timestamps + the already-ticking elapsedMs (no new
   * Date.now() call here, so this stays hydration-safe like elapsedMs itself). */
  const { isPending, phaseMs, phaseLabel } = runPhase(run, isLive, elapsedMs, statusLabel);

  /* ── Live state polling ── */
  // A failing endpoint is not asked again every interval: after each failure
  // in a row the hook sits out 1, 3, 7, then at most 15 ticks.
  const failuresRef = useRef(0);
  const skipTicksRef = useRef(0);
  const backOff = useCallback(() => {
    failuresRef.current += 1;
    skipTicksRef.current = Math.min(2 ** failuresRef.current - 1, 15);
  }, []);
  const fetchLiveState = useCallback(async () => {
    if (fetchInFlightRef.current || terminalRefreshCompleteRef.current) return;
    fetchInFlightRef.current = true;
    const controller = new AbortController();
    requestRef.current = controller;
    setIsRefreshing(true);
    try {
      const response = await fetch(
        `/api/v1/runs/${encodeURIComponent(run.name)}/logs?namespace=${encodeURIComponent(namespace)}`,
        { cache: 'no-store', signal: mergeAbortSignals(controller.signal, POLL_FETCH_TIMEOUT_MS) },
      );
      if (!response.ok) {
        setPollingError(`Log fetch failed (${response.status})`);
        backOff();
        // Gone or forbidden will not fix itself: stop asking every interval.
        if (response.status === 403 || response.status === 404) setIsPollingEnabled(false);
        return;
      }
      const data: LiveLogResponse = await response.json();
      if (controller.signal.aborted) return;
      setPollingError(null);
      failuresRef.current = 0;
      const source = data.log_source ?? 'db';

      setLogSource(source);
      const nextStatus = normalizeStatus(data.status ?? 'unknown');
      setCurrentStatus(nextStatus);

      const { container, cluster } = updateLogWindow(data);
      if (cluster && !container) {
        if (!userPinnedTabRef.current) setActiveTab('cluster');
      } else if (container) {
        if (!userPinnedTabRef.current) setActiveTab('container');
      }

      const terminal = isTerminalStatus(data.status ?? 'unknown');
      if (terminal) {
        setIsPollingEnabled(false);
      }
      if (data.termination_reason) {
        setTerminationReason(data.termination_reason);
      }

      if (!terminal) {
        // Refresh only on a real transition. `started_at` arrives on the Server
        // Component's Run, never in this response, so while it is still unset we
        // keep refreshing to pick up the pending -> running split; once it lands
        // (or the status moves) steady-state refreshes stop entirely.
        if (nextStatus !== lastRefreshedStatusRef.current || run.started_at == null) {
          lastRefreshedStatusRef.current = nextStatus;
          await onRunRefresh?.(false);
        }
      } else if (!terminalRefreshCompleteRef.current) {
        await onRunRefresh?.(true);
        terminalRefreshCompleteRef.current = true;
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setPollingError(err instanceof Error ? err.message : 'Failed to fetch logs');
        backOff();
      }
    } finally {
      fetchInFlightRef.current = false;
      setIsRefreshing(false);
    }
  }, [backOff, namespace, onRunRefresh, run.name, run.started_at, updateLogWindow]);

  // Held in a ref so the effect below doesn't restart the interval (and fire
  // an extra immediate fetch) merely because fetchLiveState's identity
  // churned — e.g. a Server Component re-render after revalidateTag('runs')
  // handing down a structurally-equal-but-new `run` object.
  const fetchLiveStateRef = useRef(fetchLiveState);
  useEffect(() => {
    fetchLiveStateRef.current = fetchLiveState;
  }, [fetchLiveState]);

  /* ── Live event stream ──
   * Each event says "the log or status changed": fetch now. The stream ends
   * after a terminal status; polling covers a stream that can't open. */
  const streamOpenRef = useRef(false);
  const safetyTicksRef = useRef(0);
  const live = isPollingEnabled && !isTerminalStatus(currentStatus);
  useEffect(() => {
    if (!live || typeof EventSource === 'undefined') return;
    let events: EventSource | null = null;
    const close = () => {
      events?.close();
      events = null;
      streamOpenRef.current = false;
    };
    const open = () => {
      if (events) return;
      events = new EventSource(
        `/api/v1/runs/${encodeURIComponent(run.name)}/logs/events?namespace=${encodeURIComponent(namespace)}`,
      );
      events.addEventListener('open', () => {
        streamOpenRef.current = true;
      });
      events.addEventListener('run_changed', (event) => {
        fetchLiveStateRef.current();
        const status = (event as MessageEvent<string>).data;
        if (status === 'missing' || isTerminalStatus(status)) close();
      });
      events.addEventListener('error', () => {
        // `error` also fires on an ordinary reconnect; only CLOSED is gone.
        if (events?.readyState === EventSource.CLOSED) close();
      });
    };
    const onVisibility = () => (document.hidden ? close() : open());
    if (!document.hidden) open();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      close();
    };
  }, [live, namespace, run.name]);

  useEffect(() => {
    if (!isPollingEnabled || isTerminalStatus(currentStatus)) {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
      return;
    }

    // A hidden tab does not poll (a forgotten tab on a long run would otherwise
    // ask forever); showing it again fetches at once, then resumes the interval.
    const start = () => {
      if (pollRef.current) return;
      fetchLiveStateRef.current();
      pollRef.current = setInterval(() => {
        // Backing off after failures: sit out this tick. Only the timer
        // backs off; a retry the user asks for always goes through.
        if (skipTicksRef.current > 0) {
          skipTicksRef.current -= 1;
          return;
        }
        // An open stream already triggers each fetch: only every Nth tick goes through.
        if (streamOpenRef.current && ++safetyTicksRef.current % SSE_SAFETY_NET_MULTIPLIER !== 0) {
          return;
        }
        fetchLiveStateRef.current();
      }, pollInterval);
    };
    const stop = () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    if (!document.hidden) start();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [currentStatus, isPollingEnabled, pollInterval]);

  /* ── Parsed lines (separated by tab) ── */
  const containerParsedLines = useMemo<ParsedLine[]>(() => {
    const allLines = classifyLines(containerLogs || '');
    if (!search.trim()) return allLines;
    return allLines.filter((line) => line.raw.toLowerCase().includes(search.toLowerCase()));
  }, [containerLogs, search]);

  const clusterParsedLines = useMemo<ParsedLine[]>(() => {
    const allLines = (clusterLogs || '').split('\n').map(classifyClusterLine);
    if (!search.trim()) return allLines;
    return allLines.filter((line) => line.raw.toLowerCase().includes(search.toLowerCase()));
  }, [clusterLogs, search]);

  const sidecarParsedLines = useMemo<ParsedLine[]>(() => {
    const allLines = classifyLines(sidecarLogs || '');
    if (!search.trim()) return allLines;
    return allLines.filter((line) => line.raw.toLowerCase().includes(search.toLowerCase()));
  }, [sidecarLogs, search]);

  const activeParsedLines =
    activeTab === 'container'
      ? containerParsedLines
      : activeTab === 'cluster'
        ? clusterParsedLines
        : sidecarParsedLines;
  const activeLogs =
    activeTab === 'container' ? containerLogs : activeTab === 'cluster' ? clusterLogs : sidecarLogs;
  const activeIsEmpty = !activeLogs.trim();

  const matchCount = useMemo(() => {
    if (!search.trim()) return 0;
    return activeParsedLines.length;
  }, [search, activeParsedLines]);

  const totalLineCount = useMemo(() => {
    return (activeLogs || '').split('\n').length;
  }, [activeLogs]);

  return {
    // State
    currentStatus,
    setCurrentStatus,
    terminationReason,
    setTerminationReason,
    containerLogs,
    clusterLogs,
    sidecarLogs,
    logsTruncated,
    hasTimeoutNotice,
    logSource,
    search,
    setSearch,
    autoScroll,
    setAutoScroll,
    isRefreshing,
    pollingError,
    elapsedMs,
    isPending,
    phaseMs,
    phaseLabel,
    isMutating,
    setIsMutating,
    activeTab,
    setActiveTab: selectTab,
    isPollingEnabled,
    setIsPollingEnabled,

    // Refs
    containerViewportRef,
    clusterViewportRef,
    sidecarViewportRef,

    // Derived
    isLive,
    hasClusterLogs,
    hasContainerLogs,
    hasSidecarLogs,
    statusColor,
    statusLabel,
    statusCssKey,

    // Parsed lines
    containerParsedLines,
    clusterParsedLines,
    sidecarParsedLines,
    activeParsedLines,
    activeLogs,
    activeIsEmpty,
    matchCount,
    totalLineCount,

    // Actions
    fetchLiveState,
    normalizeStatus,
  };
}
