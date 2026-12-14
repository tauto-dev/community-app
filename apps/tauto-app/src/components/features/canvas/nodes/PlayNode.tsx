import { useCallback, useState } from "react";
import type { NodeProps } from "@xyflow/react";
import { TextInput } from "@mantine/core";
import { HiOutlineFastForward, HiOutlinePlay } from "react-icons/hi";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/config/constants";
import { runEntity } from "@/server/actions/run.actions";
import { notifyActionResult } from "@/lib/notifications";
import RunOptionsModal from "@/components/ui/buttons/RunOptionsModal";
import type { RunOverrides, SurveyQuestion } from "@/types";
import ViewNodeShell from "@/components/features/canvas/flow/ViewNodeShell";
import { VpnAnchorChip } from "@/components/features/canvas/flow/VpnIndicator";
import type { VpnProvider } from "@/components/ui/logos/vpnProviders";
import { makeEditDeleteActions } from "./OverviewNodeShell";
import type { AccentColor, NodeAction, ViewNodeShellProps } from "@/components/features/canvas/flow/ViewNodeShell";

/**
 * Unified play node.
 *
 * mode "display" — read-only card (overview, play viewer).
 *   Pass `interactive: true` + `namespace` for Run + Edit/Delete actions.
 *   Non-interactive renders colored multi-target handles for the play viewer.
 *
 * mode "form"    — TextInputs for name/description (play builder).
 */
type PlayNodeData = {
  mode?: "display" | "form";
  accent?: AccentColor;
  handles?: ViewNodeShellProps["handles"];

  // Display mode
  name?: string;
  description?: string;
  namespace?: string;
  interactive?: boolean;

  // Form mode
  form?: any;
  isUpdateForm?: boolean;

  // VPN indicator — set when this play has a Connected Network attached
  connectedNetwork?: string;
  connectedNetworkType?: VpnProvider;

  // With questions, Run opens the launch modal to ask them (overview page).
  survey?: SurveyQuestion[];
  locked_launch_options?: string[];

  // Called right after a run is successfully triggered, for an immediate
  // out-of-cycle topology reload (overview page only).
  onRunTriggered?: () => void;
} & Record<string, unknown>;

const FORM_TARGET_HANDLES = [
  "project-in", "inventory-in", "env-in", "options-in", "infra-in", "locks-in", "survey-in",
] as const;

export default function PlayNode({ data, selected }: NodeProps) {
  const d = data as PlayNodeData;
  if ((d.mode ?? "display") === "form") return <PlayFormNode d={d} selected={selected} />;
  return <PlayDisplayNode d={d} selected={selected} />;
}

/** Form mode (play builder): the play's name and description, one handle per source node. */
function PlayFormNode({ d, selected }: { d: PlayNodeData; selected?: boolean }) {
  return (
    <ViewNodeShell
      label="Play"
      icon={<HiOutlinePlay size={14} />}
      accent={d.accent ?? "violet"}
      selected={selected}
      isError={!d.form?.values?.name}
      handles={d.handles ?? {
        // One dot per source node, spread evenly down the card's left edge.
        target: FORM_TARGET_HANDLES.map((id, i) => ({
          id,
          style: { top: `${((i + 1) * 100) / (FORM_TARGET_HANDLES.length + 1)}%` },
          ...(id === "options-in" ? { handleClass: "!bg-teal-500 dark:!bg-teal-400" } : {}),
        })),
      }}
    >
      <div className="space-y-3 pt-1">
        <TextInput
          name="name"
          label="Name"
          placeholder="Play name"
          disabled={d.isUpdateForm}
          required
          {...d.form.getInputProps("name")}
          classNames={{ input: "nopan" }}
        />
        <TextInput
          name="description"
          label="Description"
          placeholder="Play description"
          {...d.form.getInputProps("description")}
          classNames={{ input: "nopan" }}
        />
      </div>
    </ViewNodeShell>
  );
}

/** Display mode (overview, play viewer): run, edit and delete when interactive. */
function PlayDisplayNode({ d, selected }: { d: PlayNodeData; selected?: boolean }) {
  const router = useRouter();
  const { onRunTriggered } = d;
  const survey = d.survey ?? [];
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const launch = useCallback(async (overrides?: RunOverrides) => {
    if (!d.namespace || !d.name) return;
    setIsPending(true);
    const result = await runEntity("plays", d.name, d.namespace, overrides).finally(() => setIsPending(false));
    if (notifyActionResult(result, {
      successTitle: "Run started",
      successMessage: `${d.name} is now running.`,
      errorTitle: "Run not started",
      errorMessage: `Could not run ${d.name}. Please try again.`,
    })) {
      setOptionsOpen(false);
      onRunTriggered?.();
      router.refresh();
    }
  }, [d.name, d.namespace, onRunTriggered, router]);

  // A play with a survey must be asked it first: a bare launch would get a 422.
  const handleRun = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (survey.length) setOptionsOpen(true);
    else void launch();
  }, [survey.length, launch]);

  const interactive = d.interactive && d.namespace;

  const actions: NodeAction[] | undefined = interactive
    ? [
        { label: "Run", icon: <HiOutlineFastForward size={14} />, color: "green", onClick: handleRun },
        ...makeEditDeleteActions(router, d.namespace!, "plays", d.name!),
      ]
    : undefined;

  const handles = d.handles ?? (interactive
    ? { source: true, target: true }
    : {
        target: [
          { id: "project-in", style: { top: "30%" }, handleClass: "!bg-blue-500 dark:!bg-blue-400" },
          { id: "inventory-in", style: { top: "50%" }, handleClass: "!bg-green-500 dark:!bg-green-400" },
          { id: "env-in", style: { top: "70%" }, handleClass: "!bg-amber-500 dark:!bg-amber-400" },
        ],
      });

  return (
    <>
      <ViewNodeShell
        label="Play"
        icon={interactive ? <HiOutlineFastForward size={14} /> : <HiOutlinePlay size={14} />}
        accent={d.accent ?? (interactive ? "green" : "violet")}
        selected={selected}
        onClick={interactive ? () => router.push(ROUTES.entityGet(d.namespace!, "plays", d.name!)) : undefined}
        actions={actions}
        handles={handles}
        name={d.name}
        description={d.description}
        edgeChip={
          d.connectedNetwork && interactive ? (
            <VpnAnchorChip networkName={d.connectedNetwork} side="right" provider={d.connectedNetworkType} />
          ) : undefined
        }
      />
      {interactive && survey.length > 0 && (
        // The modal portals out of the canvas, but React still bubbles its events
        // to React Flow's node wrapper: stop them so a click inside doesn't select
        // the node and keys (arrows, Enter) don't reach its keyboard handling.
        <div
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          className="contents"
        >
          <RunOptionsModal
            opened={optionsOpen}
            onClose={() => setOptionsOpen(false)}
            onRun={launch}
            entityName={d.name!}
            pending={isPending}
            locked={d.locked_launch_options}
            survey={survey}
          />
        </div>
      )}
    </>
  );
}
