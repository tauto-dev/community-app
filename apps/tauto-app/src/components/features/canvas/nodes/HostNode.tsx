import type { NodeProps } from "@xyflow/react";
import { Select, Text } from "@mantine/core";
import { HiOutlineServer } from "react-icons/hi";
import { HiOutlineNoSymbol } from "react-icons/hi2";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/config/constants";
import ViewNodeShell from "@/components/features/canvas/flow/ViewNodeShell";
import { makeEditDeleteActions } from "./OverviewNodeShell";
import type { AccentColor, NodeAction, ViewNodeShellProps } from "@/components/features/canvas/flow/ViewNodeShell";

/**
 * Unified host node.
 *
 * mode "display" — read-only card (overview, inventory viewer).
 *   Pass `interactive: true` + `namespace` for click navigation & edit/delete actions.
 *
 * mode "select"  — single-host picker (inventory builder).
 */
type HostNodeData = {
  mode?: "display" | "select";
  // Display mode
  name?: string;
  hostname?: string;
  ip?: string;
  namespace?: string;
  interactive?: boolean;
  accent?: AccentColor;
  handles?: ViewNodeShellProps["handles"];
  // Select mode
  hostId?: string;
  hosts?: string[];
  value?: string;
  onChangeHost?: (hostId: string, value: string) => void;
  onRemoveHost?: (hostId: string) => void;
} & Record<string, unknown>;

export default function HostNode({ data, selected }: NodeProps) {
  const d = data as HostNodeData;
  const router = useRouter();
  const mode = d.mode ?? "display";

  if (mode === "select") {
    const actions: NodeAction[] = d.onRemoveHost
      ? [{ label: "Detach host", icon: <HiOutlineNoSymbol size={14} />, color: "orange", onClick: (e) => { e.stopPropagation(); d.onRemoveHost!(d.hostId!); } }]
      : [];

    return (
      <ViewNodeShell
        label="Host"
        icon={<HiOutlineServer size={14} />}
        accent={d.accent ?? "violet"}
        selected={selected}
        handles={d.handles ?? { source: [{ id: "out", handleClass: "!bg-brand-500 dark:!bg-brand-400" }] }}
        actions={actions}
      >
        <Select
          placeholder="Pick host"
          data={d.hosts || []}
          value={d.value}
          onChange={(v) => d.onChangeHost?.(d.hostId!, v ?? "")}
          searchable
          nothingFoundMessage="No matching host found..."
          classNames={{ input: "nopan" }}
          comboboxProps={{ withinPortal: true }}
        />
      </ViewNodeShell>
    );
  }

  // Display mode
  const interactive = d.interactive && d.namespace;
  const actions: NodeAction[] | undefined = interactive
    ? makeEditDeleteActions(router, d.namespace!, "hosts", d.name!)
    : undefined;

  const canNavigate = d.namespace && d.name;

  return (
    <ViewNodeShell
      label="Host"
      icon={<HiOutlineServer size={14} />}
      accent={d.accent ?? "violet"}
      selected={selected}
      onClick={canNavigate ? () => router.push(ROUTES.entityGet(d.namespace!, "hosts", d.name!)) : undefined}
      actions={actions}
      handles={d.handles ?? { source: true }}
      name={d.name}
    >
      {d.hostname && (
        <Text size="xs" className="text-content-secondary truncate font-mono">
          {d.hostname}
        </Text>
      )}
      {d.ip && (
        <Text size="xs" className="text-content-muted font-mono truncate" title={d.ip}>
          {d.ip}
        </Text>
      )}
    </ViewNodeShell>
  );
}

