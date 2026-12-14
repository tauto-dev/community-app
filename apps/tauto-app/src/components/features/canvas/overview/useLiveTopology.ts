"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TopologyResponse } from "@/types";
import { config } from "@/config/app.config";
import { clientLogger } from "@/lib/logger/client";

interface UseLiveTopologyOptions {
  namespace: string;
  fallbackInterval?: number;
}

/**
 * How the canvas is currently being kept up to date. `sse` means the event
 * stream is connected and invalidations arrive as they happen; `fallback`
 * means it is not, and the timer is the only thing refreshing the canvas.
 * Without this the two are indistinguishable from the outside — a dead stream
 * looks exactly like a working one, only slower.
 */
export type TopologyLiveMode = "sse" | "fallback";

/** How much to slow the safety-net timer down while the stream is connected. */
const SSE_SAFETY_NET_MULTIPLIER = 5;

/**
 * Fetches authoritative topology snapshots after SSE invalidations, with a
 * slow safety-net refresh for missed advisory events.
 */
export function useLiveTopology({
  namespace,
  fallbackInterval = config.topology.fallbackInterval,
}: UseLiveTopologyOptions) {
  const [topology, setTopology] = useState<TopologyResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveMode, setLiveMode] = useState<TopologyLiveMode>("fallback");
  const signatureRef = useRef<string | null>(null);
  const inFlightRef = useRef<Promise<TopologyResponse | null> | null>(null);
  const refreshQueuedRef = useRef(false);
  const requestAbortRef = useRef<AbortController | null>(null);
  const activeNamespaceRef = useRef(namespace);

  const fetchTopology = useCallback(
    async (isManualRefetch = false): Promise<TopologyResponse | null> => {
      if (inFlightRef.current) {
        refreshQueuedRef.current = true;
        return inFlightRef.current;
      }

      if (isManualRefetch) setIsRefetching(true);
      const controller = new AbortController();
      requestAbortRef.current = controller;

      const request = async () => {
        let latest: TopologyResponse | null = null;
        do {
          refreshQueuedRef.current = false;
          try {
            const params = new URLSearchParams({ namespace });
            const response = await fetch(
              `/api/v1/topology?${params.toString()}`,
              { cache: "no-store", signal: controller.signal },
            );
            if (
              controller.signal.aborted ||
              activeNamespaceRef.current !== namespace
            ) {
              return null;
            }
            if (!response.ok) {
              // Auth/access lost: hard reload on purpose so the client router
              // cache drops pages rendered with the old permissions.
              if (response.status === 401) {
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                window.location.href = "/authentication/login";
                return null;
              }
              if (response.status === 403) {
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                window.location.href = `/access-denied?namespace=${encodeURIComponent(namespace)}`;
                return null;
              }
              throw new Error(`Topology fetch failed (${response.status})`);
            }
            const json = await response.json();
            if (
              controller.signal.aborted ||
              activeNamespaceRef.current !== namespace
            ) {
              return null;
            }
            const data: TopologyResponse = json.data ?? json;
            const signature = JSON.stringify(data);
            if (signature !== signatureRef.current) {
              signatureRef.current = signature;
              setTopology(data);
            }
            setError(null);
            latest = data;
            // Only leave the loading state once a request has actually
            // resolved — never on an aborted or superseded one, or the empty
            // state flashes before the first real payload arrives.
            if (activeNamespaceRef.current === namespace) {
              setIsLoading(false);
            }
          } catch (err) {
            if (controller.signal.aborted) {
              return null;
            }
            const message =
              err instanceof Error ? err.message : "Failed to fetch topology";
            clientLogger.warn("topology snapshot refresh failed", {
              error: message,
              namespace,
            });
            if (signatureRef.current === null) {
              setError(message);
            }
            latest = null;
            if (activeNamespaceRef.current === namespace) {
              setIsLoading(false);
            }
          }
        } while (refreshQueuedRef.current && !controller.signal.aborted);
        return latest;
      };

      const pending = request().finally(() => {
        if (inFlightRef.current === pending) {
          inFlightRef.current = null;
        }
        if (requestAbortRef.current === controller) {
          requestAbortRef.current = null;
        }
        if (isManualRefetch) setIsRefetching(false);
      });
      inFlightRef.current = pending;
      return pending;
    },
    [namespace],
  );

  useEffect(() => {
    activeNamespaceRef.current = namespace;
    requestAbortRef.current?.abort();
    requestAbortRef.current = null;
    inFlightRef.current = null;
    refreshQueuedRef.current = false;
    signatureRef.current = null;
    setTopology(null);
    setIsLoading(true);
    fetchTopology();
    return () => {
      requestAbortRef.current?.abort();
      requestAbortRef.current = null;
      inFlightRef.current = null;
      refreshQueuedRef.current = false;
    };
  }, [fetchTopology, namespace]);

  useEffect(() => {
    let events: EventSource | null = null;
    let fallback: ReturnType<typeof setInterval> | null = null;

    const stopLiveUpdates = () => {
      events?.close();
      events = null;
      setLiveMode("fallback");
      if (fallback) {
        clearInterval(fallback);
        fallback = null;
      }
    };

    const armFallback = (interval: number) => {
      if (fallback) clearInterval(fallback);
      fallback = setInterval(() => {
        fetchTopology();
      }, interval);
    };

    const startLiveUpdates = () => {
      stopLiveUpdates();
      let errorReported = false;
      const params = new URLSearchParams({ namespace });
      events = new EventSource(
        `/api/v1/topology/events?${params.toString()}`,
      );
      events.addEventListener("topology_changed", () => {
        fetchTopology();
      });
      events.addEventListener("open", () => {
        errorReported = false;
        setLiveMode("sse");
        // A connected stream already delivers every change, so the timer drops
        // back to a rare safety net for invalidations lost in transit.
        armFallback(fallbackInterval * SSE_SAFETY_NET_MULTIPLIER);
        fetchTopology();
      });
      events.addEventListener("error", () => {
        // EventSource fires `error` on an ordinary reconnect too, where it
        // re-opens on its own — only a CLOSED stream is really gone.
        if (events?.readyState !== EventSource.CLOSED) return;
        setLiveMode("fallback");
        armFallback(fallbackInterval);
        if (!errorReported) {
          clientLogger.warn("topology event stream disconnected", {
            namespace,
          });
          errorReported = true;
        }
      });
      armFallback(fallbackInterval);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLiveUpdates();
      } else {
        startLiveUpdates();
        fetchTopology();
      }
    };

    if (!document.hidden) startLiveUpdates();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopLiveUpdates();
    };
  }, [fallbackInterval, fetchTopology, namespace]);

  const refetch = useCallback(async () => {
    return fetchTopology(true);
  }, [fetchTopology]);

  return { topology, isLoading, isRefetching, error, refetch, liveMode };
}
