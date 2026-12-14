"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge, Button, Group, Paper, Stack, Text } from "@mantine/core";
import { HiOutlineChevronDown, HiOutlineShare } from "react-icons/hi";
import { ROUTES } from "@/config/constants";
import { formatDuration } from "@/lib/utils/duration";
import type { WorkflowRun } from "@/types";
import WaitingDecision from "./WaitingDecision";
import { StepStrip } from "./WorkflowRunsDrawer";
import WorkflowGraph from "./WorkflowGraph";
import { useRunGraph } from "./useRunGraph";
import { STATUS_LABEL, fullTime, isActiveWorkflow, secondsBetween, stepCounts, workflowStatusStyle } from "./workflowStatus";

/**
 * One workflow run on the overview's Workflows board: who, how far, what
 * waits for a person, and its steps live (each with the run it executed).
 */
export default function WorkflowRunLane({
  namespace,
  run,
  onChanged,
  collapsed: startCollapsed = false,
}: {
  namespace: string;
  run: WorkflowRun;
  onChanged: () => void;
  /** Finished runs start folded to their step dots: the live ones stand out. */
  collapsed?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(startCollapsed);
  const { nodes, edges, statuses, stepRuns } = useRunGraph(run, namespace);
  const active = isActiveWorkflow(run.status);
  const counts = stepCounts(run);
  const ago = secondsBetween(run.createdAt);
  const took = active || run.finished_at ? secondsBetween(run.createdAt, run.finished_at) : null;

  return (
    <Paper
      withBorder
      radius="md"
      p="sm"
      aria-label={`Workflow run ${run.name} of ${run.workflow}, ${STATUS_LABEL[run.status] ?? run.status}`}
      className={active ? "border-brand-300 dark:border-brand-500/40" : undefined}
    >
      <Stack gap="xs">
        <Group justify="space-between" wrap="wrap" gap="xs">
          <Group gap="xs" wrap="nowrap" className="min-w-0">
            <Badge variant="light" style={workflowStatusStyle(run.status)}>
              {STATUS_LABEL[run.status] ?? run.status}
            </Badge>
            <HiOutlineShare size={14} aria-hidden className="flex-shrink-0 text-content-secondary" />
            <Text
              component={Link}
              href={ROUTES.entityGet(namespace, "workflows", run.workflow)}
              size="sm"
              fw={700}
              className="truncate hover:underline"
            >
              {run.workflow}
            </Text>
            <Text size="sm" c="dimmed">
              ·
            </Text>
            <Text
              component={Link}
              href={ROUTES.workflowRun(namespace, run.name)}
              size="sm"
              className="truncate text-brand-700 hover:underline dark:text-brand-300"
              title="Open this run"
            >
              {run.name}
            </Text>
          </Group>
          <Text size="xs" c="dimmed" title={fullTime(run.createdAt)}>
            {counts.done} of {counts.total} steps{counts.skipped ? ` · ${counts.skipped} skipped` : ""}
            {ago != null ? ` · started ${formatDuration(Math.max(ago, 1))} ago by ${run.launchedBy || "—"}` : ""}
            {took != null ? ` · ${active ? "running for" : "took"} ${formatDuration(Math.max(took, 1))}` : ""}
          </Text>
        </Group>
        <WaitingDecision namespace={namespace} run={run} onDecided={onChanged} />
        {collapsed ? (
          <Group justify="space-between" wrap="nowrap">
            <StepStrip run={run} />
            <Button
              size="compact-xs"
              variant="subtle"
              rightSection={<HiOutlineChevronDown size={12} />}
              onClick={() => setCollapsed(false)}
              aria-label={`Show the steps of ${run.name}`}
            >
              Show steps
            </Button>
          </Group>
        ) : (
          <WorkflowGraph nodes={nodes} edges={edges} statuses={statuses} stepRuns={stepRuns} height="230px" />
        )}
      </Stack>
    </Paper>
  );
}
