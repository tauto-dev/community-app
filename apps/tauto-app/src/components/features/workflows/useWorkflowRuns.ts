"use client";

import { useCallback, useEffect, useState } from "react";
import { listWorkflowRuns } from "@/server/actions/workflow.actions";
import type { WorkflowRun } from "@/types";
import { isActiveWorkflow } from "./workflowStatus";

// The canvas's event stream fires on every workflow-run change: reused here.
// While a run is active and the stream is down, this polls instead.
const FALLBACK_POLL_MS = 5000;

/**
 * Calls `load` now, again on each workspace change (the canvas's event
 * stream), and every few seconds while `pollWhile` holds and the stream is down.
 */
export function useLiveReload(namespace: string, enabled: boolean, load: () => Promise<void>, pollWhile: boolean) {
  const [streamOpen, setStreamOpen] = useState(false);

  useEffect(() => {
    if (enabled) void load();
  }, [enabled, load]);

  useEffect(() => {
    if (!enabled || typeof EventSource === "undefined") return;
    const events = new EventSource(`/api/v1/topology/events?namespace=${encodeURIComponent(namespace)}`);
    events.addEventListener("open", () => setStreamOpen(true));
    events.addEventListener("topology_changed", () => void load());
    events.addEventListener("error", () => {
      if (events.readyState === EventSource.CLOSED) setStreamOpen(false);
    });
    return () => {
      events.close();
      setStreamOpen(false);
    };
  }, [enabled, namespace, load]);

  useEffect(() => {
    if (!enabled || !pollWhile || streamOpen) return;
    const timer = setInterval(() => {
      if (!document.hidden) void load();
    }, FALLBACK_POLL_MS);
    return () => clearInterval(timer);
  }, [enabled, pollWhile, streamOpen, load]);
}

/** A workflow's latest runs, kept live while `enabled`. */
export function useWorkflowRuns(namespace: string, workflow: string, enabled: boolean, limit: number) {
  const [runs, setRuns] = useState<WorkflowRun[] | null>(null);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    const result = await listWorkflowRuns(namespace, workflow, limit);
    if (result.success && result.data) {
      setRuns(result.data.runs);
      setTotal(result.data.total);
    }
  }, [namespace, workflow, limit]);

  const anyActive = Boolean(runs?.some((r) => isActiveWorkflow(r.status)));
  useLiveReload(namespace, enabled, load, anyActive);
  return { runs, total, anyActive, load };
}
