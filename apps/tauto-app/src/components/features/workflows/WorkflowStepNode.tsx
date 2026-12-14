"use client";

import Link from "next/link";
import { Badge, Stack, Text } from "@mantine/core";
import type { Node, NodeProps } from "@xyflow/react";
import { HiOutlineArrowNarrowRight, HiOutlineHand, HiOutlinePlay, HiOutlineTerminal, HiOutlineTrash } from "react-icons/hi";
import ViewNodeShell from "@/components/features/canvas/flow/ViewNodeShell";
import { PendingIndicator, RunningIndicator } from "@/components/features/canvas/nodes/RunOverviewNode";
import type { WorkflowNode } from "@/types";
import { STATUS_LABEL, workflowStatusStyle } from "./workflowStatus";

export type StepNodeData = {
  step: WorkflowNode;
  /** No link into it: it starts when the workflow runs. */
  isStart: boolean;
  /** The checks found something wrong with it. */
  hasProblem: boolean;
  /** In a run: the step's status. */
  status?: string;
  /** Editor: dots always show so links can be dragged out of it. */
  connectable: boolean;
  /** In a run: the play run this step executed (shown on the card), if any. */
  run?: StepRun;
  /** Editor: the delete icon floating just above the card on hover. */
  onRemove?: () => void;
};

export type StepNode = Node<StepNodeData, "step">;

/** The play run a step executed, as its card shows it. */
export type StepRun = { name: string; href: string; exists: boolean; took?: string };

const RUNNING = new Set(["launching", "running"]);
const WAITING = new Set(["deferred", "awaiting_approval"]);
const BUSY = new Set([...RUNNING, ...WAITING]);
const FAILED = new Set(["failed", "denied", "timed_out"]);

function detail(step: WorkflowNode): string | undefined {
  if (step.kind === "play") {
    if (!step.play) return "No play chosen";
    return step.key === step.play ? undefined : `Runs ${step.play}`; // the key already says it
  }
  return step.approval_timeout_minutes
    ? `Denied after ${step.approval_timeout_minutes} min without a decision`
    : "Waits until someone decides";
}

/** Top right of the card: "Starts first" before a run, else the step's live indicator. */
function StepHeaderBadge({ isStart, status }: { isStart?: boolean; status?: string }) {
  if (isStart && !status) {
    return (
      <Badge size="xs" variant="light" color="gray" title="Nothing links into this step: it runs first">
        Starts first
      </Badge>
    );
  }
  if (status && RUNNING.has(status)) {
    // The overview's run loader: this step is working now.
    return (
      <span role="img" aria-label="In progress" className="inline-flex">
        <RunningIndicator />
      </span>
    );
  }
  if (status && WAITING.has(status)) {
    return (
      <span role="img" aria-label="Waiting" className="inline-flex">
        <PendingIndicator />
      </span>
    );
  }
  return undefined;
}

/** The step's status in a run, and the play run it executed. */
function StepRunStatus({ status, run }: { status: string; run?: StepRun }) {
  return (
    <Stack mt={4} gap={6}>
      <Badge size="xs" variant="light" style={workflowStatusStyle(status)}>
        {STATUS_LABEL[status] ?? status}
      </Badge>
      {run && <StepRunLink run={run} />}
    </Stack>
  );
}

/** The play run this step executed, one click away; or a note that it was deleted. */
function StepRunLink({ run }: { run: StepRun }) {
  if (!run.exists) {
    return (
      <Text size="xs" c="dimmed" title={run.name}>
        Run deleted
      </Text>
    );
  }
  return (
    // The run this step executed: the card shows it, one click away.
    <Link
      href={run.href}
      onClick={(e) => e.stopPropagation()}
      className="nodrag group/run flex items-center gap-1.5 rounded-md border border-line bg-surface-2 px-2 py-1 no-underline transition-colors duration-150 hover:border-brand-400 motion-reduce:transition-none"
      title={`Open the play run ${run.name}`}
    >
      <HiOutlineTerminal size={13} className="flex-shrink-0 text-content-secondary" aria-hidden />
      <span className="min-w-0 flex-1 truncate text-xs font-medium text-content-primary">{run.name}</span>
      {run.took && <span className="text-[11px] text-content-secondary">{run.took}</span>}
      <HiOutlineArrowNarrowRight
        size={12}
        aria-hidden
        className="flex-shrink-0 text-content-secondary transition-transform duration-150 group-hover/run:translate-x-0.5 motion-reduce:transition-none"
      />
    </Link>
  );
}

/** A workflow step on the canvas: the overview's node card, play or approval. */
export default function WorkflowStepNode({ data, selected }: NodeProps<StepNode>) {
  const { step, isStart, hasProblem, status, connectable, onRemove, run } = data;
  const approval = step.kind === "approval";
  return (
    <ViewNodeShell
      actions={
        onRemove
          ? [
              {
                label: `Remove step ${step.key}`,
                icon: <HiOutlineTrash size={16} />,
                color: "red",
                onClick: (e) => {
                  e.stopPropagation();
                  onRemove();
                },
              },
            ]
          : undefined
      }
      label={approval ? "Approval" : "Play"}
      icon={approval ? <HiOutlineHand size={14} /> : <HiOutlinePlay size={14} />}
      accent={approval ? "amber" : "violet"}
      selected={selected}
      isActive={Boolean(status && BUSY.has(status))}
      isError={hasProblem || Boolean(status && FAILED.has(status))}
      name={step.key}
      description={detail(step)}
      handles={{ source: true, target: true }}
      connectable={connectable}
      headerRight={<StepHeaderBadge isStart={isStart} status={status} />}
    >
      {status && <StepRunStatus status={status} run={run} />}
    </ViewNodeShell>
  );
}
