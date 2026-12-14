"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import {
  ActionIcon,
  Badge,
  Button,
  Drawer,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import { HiOutlineChevronRight, HiOutlineTrash } from "react-icons/hi";
import ConfirmRemove from "@/components/ui/modals/Delete";
import { EmptyState } from "@/components/ui/feedback/EmptyState";
import { ROUTES } from "@/config/constants";
import { useNamespacePermissions } from "@/contexts/NamespacePermissionContext";
import type { WorkflowRun } from "@/types";
import { formatDuration } from "@/lib/utils/duration";
import { useWorkflowRuns } from "./useWorkflowRuns";
import WaitingDecision from "./WaitingDecision";
import { STATUS_LABEL, fullTime, inRunOrder, isActiveWorkflow, neverRan, secondsBetween, stepCounts, workflowStatusStyle } from "./workflowStatus";

/** Stops a button inside the entry's link from opening the run. */
const inside = (action: () => void) => (e: MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();
  action();
};

/** One dot per step, coloured by its status: what ran, at a glance. */
export function StepStrip({ run }: { run: WorkflowRun }) {
  const nodes = inRunOrder(run);
  return (
    <Group gap={4} wrap="wrap" aria-hidden>
      {nodes.map((node) => (
        <Tooltip key={node.node_key} label={`${node.node_key}: ${STATUS_LABEL[node.status] ?? node.status}`} withArrow>
          <span
            className={`inline-block h-2 w-5 rounded-full ${neverRan(node.status) ? "border border-line-strong" : ""}`}
            style={neverRan(node.status) ? undefined : { backgroundColor: workflowStatusStyle(node.status).color }}
          />
        </Tooltip>
      ))}
    </Group>
  );
}

function RunRow({
  namespace,
  run,
  onChanged,
}: {
  namespace: string;
  run: WorkflowRun;
  onChanged: () => void;
}) {
  const { has } = useNamespacePermissions();
  const active = isActiveWorkflow(run.status);
  const counts = stepCounts(run);
  const ago = secondsBetween(run.createdAt);
  const took = run.finished_at ? secondsBetween(run.createdAt, run.finished_at) : null;

  return (
    <Paper
      component={Link}
      href={ROUTES.workflowRun(namespace, run.name)}
      withBorder
      radius="md"
      p="sm"
      aria-label={`Open run ${run.name}, ${STATUS_LABEL[run.status] ?? run.status}`}
      className="group block transition-colors duration-150 hover:!border-brand-500 hover:!bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500 motion-reduce:transition-none"
    >
      <Stack gap={8}>
        <Group justify="space-between" wrap="nowrap" gap="xs">
          <Group gap="xs" wrap="nowrap" className="min-w-0">
            <Badge variant="light" style={workflowStatusStyle(run.status)}>
              {STATUS_LABEL[run.status] ?? run.status}
            </Badge>
            <Text size="sm" fw={600} truncate title={run.name}>
              {run.name}
            </Text>
          </Group>
          <Group gap={4} wrap="nowrap">
            {!active && has("workflows", "delete") && (
              <Tooltip label="Delete this run (its play runs stay in Runs)" withArrow>
                <ActionIcon
                  variant="subtle"
                  color="red"
                  aria-label={`Delete run ${run.name}`}
                  onClick={inside(() => ConfirmRemove(run.name, namespace, "workflow-runs", undefined, onChanged))}
                >
                  <HiOutlineTrash size={16} />
                </ActionIcon>
              </Tooltip>
            )}
            <HiOutlineChevronRight
              size={16}
              aria-hidden
              className="text-content-secondary transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </Group>
        </Group>

        <Group gap="sm" wrap="nowrap" justify="space-between">
          <StepStrip run={run} />
          <Text size="xs" c="dimmed" className="whitespace-nowrap">
            {counts.done}/{counts.total} steps{counts.skipped ? ` · ${counts.skipped} skipped` : ""}
          </Text>
        </Group>

        <Text size="xs" c="dimmed" title={fullTime(run.createdAt)}>
          {ago != null ? `${formatDuration(Math.max(ago, 1))} ago` : ""} by {run.launchedBy || "—"}
          {took != null ? ` · took ${formatDuration(Math.max(took, 1))}` : ""}
        </Text>

        <WaitingDecision namespace={namespace} run={run} onDecided={onChanged} />
      </Stack>
    </Paper>
  );
}

/** A workflow's runs in a right drawer: live while one is active, delete finished ones, open one. */
export default function WorkflowRunsDrawer({
  namespace,
  workflow,
  opened,
  onClose,
}: {
  namespace: string;
  workflow: string;
  opened: boolean;
  onClose: () => void;
}) {
  const [limit, setLimit] = useState(20);
  const { runs, total, anyActive, load } = useWorkflowRuns(namespace, workflow, opened, limit);

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size="lg"
      title={
        <Stack gap={0}>
          <Text fw={700}>{workflow} · history</Text>
          <Text size="xs" c="dimmed">
            {total} workflow {total === 1 ? "run" : "runs"}
            {anyActive ? " · live" : ""}
          </Text>
        </Stack>
      }
    >
      {runs === null ? (
        <Group justify="center" py="xl">
          <Loader size="sm" />
        </Group>
      ) : runs.length === 0 ? (
        <EmptyState compact title="No runs yet" description="Run the workflow: each run shows here, live while it goes." />
      ) : (
        <Stack gap="sm">
          {runs.map((run) => (
            <RunRow key={run.name} namespace={namespace} run={run} onChanged={() => void load()} />
          ))}
          {runs.length < total && (
            <Button variant="subtle" onClick={() => setLimit((n) => n + 20)}>
              Show more
            </Button>
          )}
        </Stack>
      )}
    </Drawer>
  );
}
