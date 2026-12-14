'use client';

import { useEffect, useRef } from 'react';
import type { LiveLogResponse } from './types';

/**
 * A run's last output is archived after it already reads terminal: on cancel
 * or timeout the pod gets up to 30s to stop, then its final lines are
 * captured. The page stops polling at the first terminal status, so a run
 * that ended while being watched gets its log window fetched again at these
 * delays (counted from the moment it ended).
 */
export const FINAL_LOG_REFRESH_DELAYS_MS = [10_000, 45_000];

export function useFinalLogRefresh(
  namespace: string,
  runName: string,
  isLive: boolean,
  onLogs: (data: LiveLogResponse) => unknown,
) {
  const wasLive = useRef(isLive);
  useEffect(() => {
    if (isLive) {
      wasLive.current = true;
      return;
    }
    if (!wasLive.current) return;
    const controller = new AbortController();
    const url = `/api/v1/runs/${encodeURIComponent(runName)}/logs?namespace=${encodeURIComponent(namespace)}`;
    const timers = FINAL_LOG_REFRESH_DELAYS_MS.map((delay) =>
      setTimeout(async () => {
        try {
          const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
          if (response.ok) onLogs((await response.json()) as LiveLogResponse);
        } catch {
          // Best-effort: the next refresh, or a reload, shows the final output.
        }
      }, delay),
    );
    return () => {
      controller.abort();
      timers.forEach(clearTimeout);
    };
  }, [isLive, namespace, runName, onLogs]);
}
