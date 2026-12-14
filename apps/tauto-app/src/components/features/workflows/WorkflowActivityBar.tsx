"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge, Button, Group, Paper, Text } from "@mantine/core";
import { HiOutlineArrowNarrowRight, HiOutlineClock } from "react-icons/hi";
import { PendingIndicator, RunningIndicator } from "@/components/features/canvas/nodes/RunOverviewNode";
import { ROUTES } from "@/config/constants";
import { formatDuration } from "@/lib/utils/duration";
import type { Workflow } from "@/types";
import WorkflowRunsDrawer from "./WorkflowRunsDrawer";
import { useWorkflowRuns } from "./useWorkflowRuns";
import { STATUS_LABEL, fullTime, isActiveWorkflow, secondsBetween, workflowStatusStyle } from "./workflowStatus";

type WorkflowRun = NonNullable<ReturnType<typeof useWorkflowRuns>["runs"]>[number];

/** Running and waiting counts, total and last run: live once the runs load, the page's own numbers until then. */
function activity(workflow: Workflow, runs: WorkflowRun[] | null | undefined, total: number) {
  if (!runs) {
    return {
      running: (workflow.active_runs ?? 0) - (workflow.awaiting_approval ?? 0),
      waiting: workflow.awaiting_approval ?? 0,
      count: workflow.total_runs ?? 0,
      lastStatus: workflow.last_run_status,
      // Relative to now and in the viewer's locale: only once loaded here (the server's would not match).
      lastAt: undefined,
      live: null,
    };
  }
  const active = runs.filter((r) => isActiveWorkflow(r.status));
  const last = runs[0];
  return {
    running: active.filter((r) => r.status === "running").length,
    waiting: active.filter((r) => r.status === "awaiting_approval").length,
    count: total,
    lastStatus: last?.status ?? workflow.last_run_status,
    lastAt: last?.createdAt,
    live: active.length === 1 ? active[0] : null,
  };
}

/** What the workflow is doing now, or how its last run ended. */
function ActivitySummary({
  running,
  waiting,
  lastStatus,
  lastAt,
}: {
  running: number;
  waiting: number;
  lastStatus?: string | null;
  lastAt?: string | null;
}) {
  if (running > 0 || waiting > 0) {
    return (
      <>
        {running > 0 && (
          <Group gap={6} wrap="nowrap">
            <RunningIndicator />
            <Text size="sm" fw={600}>
              {running} running
            </Text>
          </Group>
        )}
        {waiting > 0 && (
          <Group gap={6} wrap="nowrap">
            <PendingIndicator />
            <Text size="sm" fw={600}>
              {waiting} waiting for approval
            </Text>
          </Group>
        )}
      </>
    );
  }
  if (!lastStatus) {
    return (
      <Text size="sm" c="dimmed">
        Not run yet
      </Text>
    );
  }
  const ago = secondsBetween(lastAt);
  return (
    <Group gap="xs" wrap="nowrap">
      <Text size="sm" c="dimmed">
        Last run
      </Text>
      <Badge variant="light" style={workflowStatusStyle(lastStatus)}>
        {STATUS_LABEL[lastStatus] ?? lastStatus}
      </Badge>
      {ago != null && (
        <Text size="sm" c="dimmed" title={fullTime(lastAt)}>
          {formatDuration(Math.max(ago, 1))} ago
        </Text>
      )}
    </Group>
  );
}

/**
 * Above a workflow's editor: what it is doing now (or did last), live, with
 * its history one click away. Its runs are followed there, not on this page.
 */
export default function WorkflowActivityBar({ namespace, workflow }: { namespace: string; workflow: Workflow }) {
  const pathname = usePathname();
  // A run opened from the drawer moves the URL (a modal over this page): the drawer hides meanwhile.
  const [home] = useState(pathname);
  const [opened, setOpened] = useState(false);
  const { runs, total } = useWorkflowRuns(namespace, workflow.name, true, 20);

  const { running, waiting, count, lastStatus, lastAt, live } = activity(workflow, runs, total);

  return (
    <Paper withBorder radius="md" px="md" py="xs">
      <Group justify="space-between" wrap="wrap" gap="sm">
        <Group gap="sm" wrap="wrap" role="status" aria-live="polite">
          <ActivitySummary running={running} waiting={waiting} lastStatus={lastStatus} lastAt={lastAt} />
        </Group>
        <Group gap="xs" wrap="nowrap">
          {live && (
            <Button
              component={Link}
              href={ROUTES.workflowRun(namespace, live.name)}
              size="compact-sm"
              variant="light"
              rightSection={<HiOutlineArrowNarrowRight size={14} />}
            >
              Open live run
            </Button>
          )}
          <Button
            size="compact-sm"
            variant="default"
            leftSection={<HiOutlineClock size={14} />}
            onClick={() => setOpened(true)}
            aria-label={`Show the ${count} workflow runs of ${workflow.name}`}
          >
            History ({count})
          </Button>
        </Group>
      </Group>
      <WorkflowRunsDrawer
        namespace={namespace}
        workflow={workflow.name}
        opened={opened && pathname === home}
        onClose={() => setOpened(false)}
      />
    </Paper>
  );
}
