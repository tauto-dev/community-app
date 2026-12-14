"use client";

import { useEffect, useRef } from "react";
import { config } from "@/config/app.config";
import { clientLogger } from "@/lib/logger/client";

const ACTIVE_STATUSES = new Set(["running", "pending", "awaiting_approval"]);
export const AUTO_REFRESH_INTERVAL_MS = Math.max(config.logs.pollInterval, 5000);

export function hasActiveTableRows(statuses: Array<string | undefined>) {
  return statuses.some((status) => !!status && ACTIVE_STATUSES.has(status.trim().toLowerCase()));
}

interface UseAutoRefreshTableOptions {
  enabled: boolean;
  statuses: Array<string | undefined>;
  /** Must settle only after data has arrived; router.refresh() is not awaitable. */
  refresh: (signal: AbortSignal) => Promise<boolean>;
  /** Namespace/resource/query identity. Changing it invalidates old delivery. */
  scopeKey: unknown;
}

export function useAutoRefreshTable({ enabled, statuses, refresh, scopeKey }: UseAutoRefreshTableOptions) {
  const hasActiveRows = enabled && hasActiveTableRows(statuses);
  // Admission survives effect replacement: an uncancellable server action still
  // occupies its slot after navigation, visibility changes, or a new render.
  const inFlight = useRef(false);
  const pending = useRef(false);
  // Not pure indirection: when a stale effect instance's in-flight fetch
  // settles after a scope switch, this ref has already been reassigned by
  // the new effect instance, so the replay runs against the *current*
  // controller/poll — not the aborted one the old closure captured.
  const request = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!hasActiveRows) return;
    const controller = new AbortController();
    let stopped = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    const clearPoll = () => {
      clearInterval(timer);
      timer = undefined;
      pending.current = false;
    };
    const poll = async () => {
      if (controller.signal.aborted || stopped || document.hidden) return;
      if (inFlight.current) {
        pending.current = true;
        return;
      }
      inFlight.current = true;
      try {
        const keepPolling = await refresh(controller.signal);
        if (!controller.signal.aborted && !keepPolling) {
          stopped = true;
          clearPoll();
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          clientLogger.warn('table refresh failed; keeping current rows', { error: String(error) });
        }
      } finally {
        inFlight.current = false;
        if (pending.current) {
          pending.current = false;
          request.current?.();
        }
      }
    };
    request.current = () => { void poll(); };
    const startPoll = () => {
      clearInterval(timer);
      if (!stopped) timer = setInterval(() => { void poll(); }, AUTO_REFRESH_INTERVAL_MS);
    };
    const onVisibility = () => {
      if (document.hidden) clearPoll();
      else {
        void poll();
        startPoll();
      }
    };
    if (!document.hidden) startPoll();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      controller.abort();
      clearPoll();
      request.current = null;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [hasActiveRows, refresh, scopeKey]);

  return { isLive: hasActiveRows };
}
