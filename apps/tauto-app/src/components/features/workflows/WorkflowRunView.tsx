"use client";

import { LocalTime } from "@/components/ui/data-display/LocalTime";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Badge, Button, Group, Stack, Text } from "@mantine/core";
import { HiOutlineHand } from "react-icons/hi";
import { cancelWorkflowRun, decideApproval } from "@/server/actions/workflow.actions";
import { notifyActionResult } from "@/lib/notifications";
import { useNamespacePermissions } from "@/contexts/NamespacePermissionContext";
import type { WorkflowRun } from "@/types";
import WorkflowGraph from "./WorkflowGraph";
import { formatDuration } from "@/lib/utils/duration";
import WorkflowRunSteps from "./WorkflowRunSteps";
import { useRunGraph } from "./useRunGraph";
import { STATUS_LABEL, isActiveWorkflow, secondsBetween, stepCounts, workflowStatusStyle } from "./workflowStatus";

// Polling covers a stream that can't open; while one is open, only every Nth tick refreshes.
const REFRESH_MS = 3000;
const SSE_SAFETY_NET_MULTIPLIER = 5;


/** One workflow run: its graph with each step's status, and the steps waiting for a person. */
export default function WorkflowRunView({ namespace, run }: { namespace: string; run: WorkflowRun }) {
  const router = useRouter();
  const canDecide = useNamespacePermissions().has("approvals", "write");
  const [pending, setPending] = useState(false);
  const active = isActiveWorkflow(run.status);
  const { nodes, edges, statuses, stepRuns } = useRunGraph(run, namespace);
  const specOf = (key: string) => nodes.find((n) => n.key === key);
  const counts = stepCounts(run);
  const took = active || run.finished_at ? secondsBetween(run.createdAt, run.finished_at) : null;

  const streamOpenRef = useRef(false);
  useEffect(() => {
    if (!active) return;
    let ticks = 0;
    const timer = setInterval(() => {
      if (document.hidden) return;
      if (streamOpenRef.current && ++ticks % SSE_SAFETY_NET_MULTIPLIER !== 0) return;
      router.refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [active, router]);

  // The stream stays closed while the tab is hidden (polling pauses too).
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const onVisibility = () => setVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Each event says "the run changed": refetch the page's data.
  useEffect(() => {
    if (!active || !visible || typeof EventSource === "undefined") return;
    const events = new EventSource(
      `/api/v1/workflow-runs/${encodeURIComponent(run.name)}/events?namespace=${encodeURIComponent(namespace)}`
    );
    events.addEventListener("open", () => {
      streamOpenRef.current = true;
    });
    events.addEventListener("run_changed", () => router.refresh());
    events.addEventListener("error", () => {
      // `error` also fires on an ordinary reconnect; only CLOSED is gone.
      if (events.readyState === EventSource.CLOSED) streamOpenRef.current = false;
    });
    return () => {
      events.close();
      streamOpenRef.current = false;
    };
  }, [active, visible, namespace, run.name, router]);

  const act = async (request: () => ReturnType<typeof cancelWorkflowRun>, title: string, message: string) => {
    setPending(true);
    try {
      const result = await request();
      if (notifyActionResult(result, { successTitle: title, successMessage: message, errorTitle: "Not done" })) {
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <Stack gap="md">
      <Group justify="space-between" wrap="wrap">
        <Group gap="sm" wrap="wrap">
          <Badge variant="light" size="lg" style={workflowStatusStyle(run.status)}>
            {STATUS_LABEL[run.status] ?? run.status}
          </Badge>
          <Text size="sm" fw={500}>
            {counts.done} of {counts.total} steps done{counts.skipped ? ` · ${counts.skipped} skipped` : ""}
          </Text>
          <Text size="sm" c="dimmed">
            {run.workflow} · started by {run.launchedBy || "—"} at {run.createdAt ? <LocalTime value={run.createdAt} /> : "—"}
            {took != null ? ` · ${active ? "running for" : "took"} ${formatDuration(Math.max(took, 1))}` : ""}
          </Text>
        </Group>
        {active && (
          <Button
            variant="subtle"
            color="red"
            loading={pending}
            onClick={() =>
              act(() => cancelWorkflowRun(namespace, run.name), "Workflow cancelled", run.name)
            }
          >
            Cancel
          </Button>
        )}
      </Group>

      {Object.values(statuses).includes("awaiting_approval") && (
        <Alert color="yellow" variant="light" icon={<HiOutlineHand size={18} />} title="Waiting for a decision">
          The run is paused on an approval step. Anyone with the Approvals permission can approve it (the run
          goes on along &quot;on success&quot; links) or deny it (&quot;on failure&quot; links run instead), in the steps below.
        </Alert>
      )}

      <WorkflowGraph nodes={nodes} edges={edges} statuses={statuses} stepRuns={stepRuns} height="420px" />

      <WorkflowRunSteps
        namespace={namespace}
        run={run}
        specOf={specOf}
        decision={(node) => {
          if (node.status !== "awaiting_approval" || !active) return null;
          if (!canDecide)
            return (
              <Text size="xs" c="dimmed" ta="right">
                Waiting: someone with the Approvals permission decides
              </Text>
            );
          return (
            <Group gap="xs" justify="flex-end" wrap="nowrap">
              <Button
                size="xs"
                color="teal"
                loading={pending}
                onClick={() =>
                  act(
                    () => decideApproval(namespace, run.name, node.node_key, "approve"),
                    "Step approved",
                    "The workflow goes on."
                  )
                }
              >
                Approve
              </Button>
              <Button
                size="xs"
                variant="light"
                color="red"
                loading={pending}
                onClick={() =>
                  act(
                    () => decideApproval(namespace, run.name, node.node_key, "deny"),
                    "Step denied",
                    "Only its failure links run."
                  )
                }
              >
                Deny
              </Button>
            </Group>
          );
        }}
      />
    </Stack>
  );
}
