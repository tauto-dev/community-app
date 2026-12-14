import type { NodeProps } from "@xyflow/react";
import { Select } from "@mantine/core";
import { HiOutlineFolder } from "react-icons/hi";
import { HiOutlineNoSymbol } from "react-icons/hi2";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/config/constants";
import ViewNodeShell from "@/components/features/canvas/flow/ViewNodeShell";
import type { AccentColor, NodeAction, ViewNodeShellProps } from "@/components/features/canvas/flow/ViewNodeShell";

/**
 * Unified project node.
 *
 * mode "select" — Select dropdown to pick project (play builder).
 * mode "view"   — read-only project ref, clickable to open GET modal (play viewer).
 */
type ProjectNodeData = {
  mode?: "select" | "view";
  accent?: AccentColor;
  handles?: ViewNodeShellProps["handles"];
  namespace?: string;

  // Select mode
  form?: any;
  projects?: string[];
  onRemove?: () => void;

  // View mode
  entity?: Record<string, any>;
  name?: string;
} & Record<string, unknown>;

export default function ProjectNode({ data, selected }: NodeProps) {
  const d = data as ProjectNodeData;
  const router = useRouter();
  const mode = d.mode ?? "select";

  /* ── View mode (play viewer — clickable read-only ref) ── */
  if (mode === "view") {
    const projectName = d.entity?.project ? String(d.entity.project) : "";

    return (
      <ViewNodeShell
        label="Project"
        icon={<HiOutlineFolder size={14} />}
        accent={d.accent ?? "blue"}
        selected={selected}
        handles={d.handles ?? { source: true }}
        name={projectName || "—"}
        onClick={projectName && d.namespace ? () => router.push(ROUTES.entityGet(d.namespace!, "projects", projectName)) : undefined}
      />
    );
  }

  /* ── Select mode (play builder) ── */
  const actions: NodeAction[] = d.onRemove
    ? [{ label: "Detach project", icon: <HiOutlineNoSymbol size={14} />, color: "orange", onClick: (e) => { e.stopPropagation(); d.onRemove!(); } }]
    : [];

  return (
    <ViewNodeShell
      label="Project"
      icon={<HiOutlineFolder size={14} />}
      accent={d.accent ?? "blue"}
      selected={selected}
      isError={!d.form?.values?.project}
      handles={d.handles ?? { source: true }}
      actions={actions}
    >
      <Select
        name="project"
        label="Project"
        placeholder="Pick your project"
        data={d.projects || []}
        searchable
        nothingFoundMessage="No matching project found..."
        {...d.form.getInputProps("project")}
        classNames={{ input: "nopan" }}
        comboboxProps={{ withinPortal: true }}
      />
    </ViewNodeShell>
  );
}
