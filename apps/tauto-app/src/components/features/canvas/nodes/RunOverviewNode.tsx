import type { NodeProps } from "@xyflow/react";
import { Text } from "@mantine/core";
import { HiOutlineTerminal, HiOutlineStop, HiOutlineClock } from "react-icons/hi";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/config/constants";
import StopModal from "@/components/ui/modals/StopModal";
import type { TopologyRun } from "@/types";
import OverviewNodeShell, { type NodeAction } from "./OverviewNodeShell";
import { StatusBadge } from "@/components/ui/data-display/StatusBadge";
import { VpnAnchorChip } from "@/components/features/canvas/flow/VpnIndicator";
import type { VpnProvider } from "@/components/ui/logos/vpnProviders";

export type RunOverviewData = TopologyRun & {
  namespace: string;
  connectedNetwork?: string;
  connectedNetworkType?: VpnProvider;
} & Record<string, unknown>;

export function PendingIndicator() {
  return (
    <span
      className="inline-flex w-2.5 h-2.5 rounded-full animate-pulse"
      style={{ background: "var(--color-status-pending)" }}
    />
  );
}

export function RunningIndicator() {
  return (
    <span
      className="inline-flex w-2.5 h-2.5 rounded-full animate-spin"
      style={{
        borderWidth: "2px",
        borderColor: "var(--color-status-running-border)",
        borderTopColor: "var(--color-status-running)",
        borderRightColor: "var(--color-status-running)",
      }}
    />
  );
}

export default function RunOverviewNode({ data }: NodeProps) {
  const run = data as RunOverviewData;
  const router = useRouter();
  const isPending = run.status === "pending";
  const isRunning = run.status === "running";
  const isActive = isPending || isRunning;

  const actions: NodeAction[] | undefined = isActive
    ? [{
        label: "Stop run",
        icon: <HiOutlineStop size={14} />,
        color: isPending ? "amber" : "blue",
        onClick: (e) => { e.stopPropagation(); StopModal(run.name, run.namespace); },
      }]
    : undefined;

  return (
    <OverviewNodeShell
      label="Run"
      icon={isPending ? <HiOutlineClock size={14} /> : <HiOutlineTerminal size={14} />}
      accent={isPending ? "amber" : isRunning ? "blue" : "gray"}
      isActive={isActive}
      onClick={() => router.push(ROUTES.entityGet(run.namespace, "runs", run.name))}
      headerRight={
        <>
          {isPending && <PendingIndicator />}
          {isRunning && <RunningIndicator />}
          <StatusBadge status={run.status} size="sm" />
        </>
      }
      actions={actions}
      // A workflow's play run links on to its workflow card, right of it.
      handles={{ target: true, source: Boolean(run.workflow) }}
      name={run.name}
      edgeChip={
        run.connectedNetwork ? (
          <VpnAnchorChip networkName={run.connectedNetwork} side="left" provider={run.connectedNetworkType} />
        ) : undefined
      }
    >
      {run.workflow ? (
        <Text size="xs" className="truncate text-brand-700 dark:text-brand-300" title={run.runnedBy}>
          via workflow {run.workflow}
        </Text>
      ) : (
        <Text size="xs" className="text-content-secondary truncate">
          by {run.runnedBy}
        </Text>
      )}
    </OverviewNodeShell>
  );
}
