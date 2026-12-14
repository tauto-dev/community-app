"use client";

import { useState, type SyntheticEvent } from "react";
import type { NodeProps } from "@xyflow/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Anchor, Badge, Button, Group, Progress, Text } from "@mantine/core";
import { HiOutlineFastForward, HiOutlineHand, HiOutlinePencil, HiOutlineShare, HiOutlineStop } from "react-icons/hi";
import { modals } from "@mantine/modals";
import { ROUTES } from "@/config/constants";
import { useNamespacePermissions } from "@/contexts/NamespacePermissionContext";
import { notifyActionResult } from "@/lib/notifications";
import { cancelWorkflowRun, decideApproval, launchWorkflow } from "@/server/actions/workflow.actions";
import { workflowStatusStyle } from "@/components/features/workflows/workflowStatus";
import type { TopologyWorkflow } from "@/types";
import OverviewNodeShell, { type NodeAction } from "./OverviewNodeShell";
import { PendingIndicator, RunningIndicator } from "./RunOverviewNode";

export type WorkflowOverviewData = TopologyWorkflow & {
  namespace: string;
  /** Called after an approve/deny is recorded, for an instant canvas reload. */
  onDecided?: () => void;
} & Record<string, unknown>;

/** Starts a run of the workflow, then reloads the canvas. */
async function start(namespace: string, name: string, onDone?: () => void) {
  const result = await launchWorkflow(namespace, name);
  notifyActionResult(result, { successTitle: "Workflow started", successMessage: name, errorTitle: "Not started" });
  onDone?.();
}

/** Asks, then cancels the run: its running play stops, later steps never start. */
function confirmStop(namespace: string, run: string, onDone?: () => void) {
  modals.openConfirmModal({
    title: `Stop ${run}`,
    centered: true,
    children: (
      <Text size="sm">
        Cancel this workflow run? Its running play is stopped and the steps after it never start.
      </Text>
    ),
    labels: { confirm: "Stop workflow", cancel: "Keep running" },
    confirmProps: { color: "orange" },
    onConfirm: async () => {
      const result = await cancelWorkflowRun(namespace, run);
      notifyActionResult(result, { successTitle: "Workflow stopped", successMessage: run, errorTitle: "Not stopped" });
      onDone?.();
    },
  });
}

// The card itself is a button (opens the workflow): keep clicks and Enter/Space
// on the controls inside it from bubbling up to it.
const stop = (e: SyntheticEvent) => e.stopPropagation();

function WaitingStep({
  namespace,
  run,
  step,
  canDecide,
  onDecided,
}: {
  namespace: string;
  run: string;
  step: TopologyWorkflow["waiting"][number];
  canDecide: boolean;
  onDecided?: () => void;
}) {
  const [pending, setPending] = useState<"approve" | "deny" | null>(null);

  const decide = async (decision: "approve" | "deny") => {
    setPending(decision);
    try {
      const result = await decideApproval(namespace, run, step.node_key, decision);
      notifyActionResult(result, {
        successTitle: decision === "approve" ? "Step approved" : "Step denied",
        successMessage: decision === "approve" ? "The workflow goes on." : "Only its failure links run.",
        errorTitle: "Not done",
      });
      // Refresh either way: a 409 means someone else already decided.
      onDecided?.();
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="flex flex-col gap-1 rounded-md border border-line bg-surface-2 px-2 py-1.5">
      <div className="flex items-center gap-1.5 min-w-0">
        <HiOutlineHand size={14} aria-hidden className="shrink-0 text-amber-600 dark:text-amber-400" />
        <Text size="xs" fw={500} className="text-content-primary truncate">
          {step.label}
        </Text>
      </div>
      {canDecide && (
        <Group gap={6} wrap="nowrap">
          <Button
            size="compact-xs"
            color="teal"
            loading={pending === "approve"}
            disabled={pending !== null}
            onClick={() => decide("approve")}
            aria-label={`Approve ${step.label}`}
          >
            Approve
          </Button>
          <Button
            size="compact-xs"
            variant="light"
            color="red"
            loading={pending === "deny"}
            disabled={pending !== null}
            onClick={() => decide("deny")}
            aria-label={`Deny ${step.label}`}
          >
            Deny
          </Button>
        </Group>
      )}
    </div>
  );
}

/** On hover, above the card: start a run or stop the one in progress, and edit. */
function workflowActions(
  wf: WorkflowOverviewData,
  run: string | null | undefined,
  { canRun, canEdit, edit }: { canRun: boolean; canEdit: boolean; edit: () => void },
): NodeAction[] {
  const stopAction = (active: string): NodeAction => ({
    label: `Stop ${active}`,
    icon: <HiOutlineStop size={14} />,
    color: "orange",
    onClick: (e) => {
      e.stopPropagation();
      confirmStop(wf.namespace, active, wf.onDecided);
    },
  });
  return [
    ...(canRun
      ? [
          {
            label: `Start ${wf.name}`,
            icon: <HiOutlineFastForward size={14} />,
            color: "green",
            onClick: (e: React.MouseEvent) => {
              e.stopPropagation();
              void start(wf.namespace, wf.name, wf.onDecided);
            },
          },
          ...(run ? [stopAction(run)] : []),
        ]
      : []),
    ...(canEdit
      ? [
          {
            label: `Edit ${wf.name}`,
            icon: <HiOutlinePencil size={14} />,
            color: "gray",
            onClick: (e: React.MouseEvent) => {
              e.stopPropagation();
              edit();
            },
          },
        ]
      : []),
  ];
}

/** A workflow run in progress: how far it got, a link to it, and the steps waiting for an approval. */
function WorkflowRunProgress({ wf, run, canDecide }: { wf: WorkflowOverviewData; run: string; canDecide: boolean }) {
  const awaiting = wf.status === "awaiting_approval";
  const percent = wf.steps_total > 0 ? Math.round((wf.steps_done / wf.steps_total) * 100) : 0;
  const progressText = `${wf.steps_done} of ${wf.steps_total} steps done`;
  return (
    // Catches the clicks bubbling from the link and buttons inside, so they don't open the workflow.
    <div role="presentation" className="mt-1.5 flex flex-col gap-1.5" onClick={stop} onKeyDown={stop}>
      {wf.steps_total > 0 && (
        <Progress
          value={percent}
          size="sm"
          radius="xl"
          color={awaiting ? "amber" : "violet"}
          aria-label={progressText}
        />
      )}
      <div className="flex items-center justify-between gap-2">
        <Text size="xs" className="text-content-secondary">
          {wf.steps_total > 0 ? progressText : "Starting"}
          {wf.active_runs > 1 ? ` · ${wf.active_runs} runs` : ""}
        </Text>
        <Anchor component={Link} href={ROUTES.workflowRun(wf.namespace, run)} size="xs" c="violet">
          View run
        </Anchor>
      </div>
      {wf.waiting.map((step) => (
        <WaitingStep
          key={step.node_key}
          namespace={wf.namespace}
          run={run}
          step={step}
          canDecide={canDecide}
          onDecided={wf.onDecided}
        />
      ))}
      {wf.waiting.length > 0 && !canDecide && (
        <Text size="xs" className="text-content-secondary">
          Waiting for someone with the Approvals permission
        </Text>
      )}
    </div>
  );
}

export default function WorkflowOverviewNode({ data, selected }: NodeProps) {
  const wf = data as WorkflowOverviewData;
  const router = useRouter();
  const { has } = useNamespacePermissions();
  const canDecide = has("approvals", "write");
  const awaiting = wf.status === "awaiting_approval";
  const isActive = wf.status !== "idle";
  const run = isActive ? wf.run : null;

  const stepsLabel = `${wf.steps} ${wf.steps === 1 ? "step" : "steps"}`;
  const description = wf.plays.length > 0 ? `${stepsLabel} · ${wf.plays.join(", ")}` : stepsLabel;

  const actions = workflowActions(wf, run, {
    canRun: has("runs", "write"),
    canEdit: has("workflows", "write"),
    edit: () => router.push(ROUTES.entityGet(wf.namespace, "workflows", wf.name)),
  });

  return (
    <OverviewNodeShell
      label="Workflow"
      icon={<HiOutlineShare size={14} />}
      accent={awaiting ? "amber" : "violet"}
      selected={selected}
      isActive={isActive}
      onClick={() => router.push(ROUTES.entityGet(wf.namespace, "workflows", wf.name))}
      headerRight={
        <>
          {wf.status === "running" && <RunningIndicator />}
          {/* A badge only when someone has to act: idle needs nothing, and a
              running workflow already shows its dot and progress. */}
          {awaiting && (
            <>
              <PendingIndicator />
              <Badge size="sm" variant="light" style={workflowStatusStyle(wf.status)}>
                Waiting for approval
              </Badge>
            </>
          )}
        </>
      }
      actions={actions.length ? actions : undefined}
      handles={{ target: true }}
      name={wf.name}
      description={description}
    >
      {run && <WorkflowRunProgress wf={wf} run={run} canDecide={canDecide} />}
    </OverviewNodeShell>
  );
}
