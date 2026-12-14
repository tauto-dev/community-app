import type { NodeProps } from "@xyflow/react";
import { Button, Skeleton } from "@mantine/core";
import { HiOutlineCog, HiOutlineCode, HiOutlineEyeOff } from "react-icons/hi";
import { HiOutlineNoSymbol } from "react-icons/hi2";
import { useState } from "react";
import dynamic from "next/dynamic";
import ViewNodeShell from "@/components/features/canvas/flow/ViewNodeShell";
import type { AccentColor, NodeAction, ViewNodeShellProps } from "@/components/features/canvas/flow/ViewNodeShell";

// Dynamic import for heavy @uiw/react-codemirror library — matches the
// pattern used by Host/Inventory/Play forms; only needed once "Edit YAML" is clicked.
const YamlCodeWindow = dynamic(() => import("@/components/ui/inputs/YamlCodeWindow"), {
  ssr: false,
  loading: () => <Skeleton height={120} radius="md" />,
});

/**
 * Unified environment node.
 *
 * mode "edit" — YAML editor toggle (play builder).
 * mode "view" — read-only YAML display (play viewer).
 */
type EnvironmentNodeData = {
  mode?: "edit" | "view";
  accent?: AccentColor;
  handles?: ViewNodeShellProps["handles"];

  // Edit mode
  form?: any;
  yamlError?: string;
  setYamlError?: (error: string) => void;
  onRemove?: () => void;

  // View mode
  entity?: Record<string, any>;
  namespace?: string;
  name?: string;
} & Record<string, unknown>;

export default function EnvironmentNode({ data, selected }: NodeProps) {
  const d = data as EnvironmentNodeData;
  if ((d.mode ?? "edit") === "view") return <EnvironmentView d={d} selected={selected} />;
  return <EnvironmentEditor d={d} selected={selected} />;
}

/** View mode (play viewer): the environment YAML, read-only. */
function EnvironmentView({ d, selected }: { d: EnvironmentNodeData; selected?: boolean }) {
  const env = typeof d.entity?.environment === "string" ? d.entity.environment : "";
  return (
    <ViewNodeShell
      label="Environment"
      icon={<HiOutlineCog size={14} />}
      accent={d.accent ?? "amber"}
      selected={selected}
      handles={d.handles ?? { source: true }}
    >
      {env ? (
        <pre className="text-xs whitespace-pre-wrap max-h-[180px] overflow-auto text-content-secondary bg-surface rounded-lg p-2 font-mono">
          {env}
        </pre>
      ) : (
        <span className="text-sm text-content-muted">—</span>
      )}
    </ViewNodeShell>
  );
}

/** Edit mode (play builder): the YAML editor, opened on demand. */
function EnvironmentEditor({ d, selected }: { d: EnvironmentNodeData; selected?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const actions: NodeAction[] = d.onRemove
    ? [{ label: "Detach environment", icon: <HiOutlineNoSymbol size={14} />, color: "orange", onClick: (e) => { e.stopPropagation(); d.onRemove!(); } }]
    : [];

  return (
    <ViewNodeShell
      label="Environment"
      icon={<HiOutlineCog size={14} />}
      accent={d.accent ?? "amber"}
      selected={selected}
      isError={!!d.yamlError}
      handles={d.handles ?? { source: true }}
      actions={actions}
    >
      <Button
        variant="light"
        color={d.yamlError ? "red" : "gray"}
        size="xs"
        leftSection={isOpen ? <HiOutlineEyeOff size={14} /> : <HiOutlineCode size={14} />}
        onClick={() => setIsOpen((v) => !v)}
        className="nopan"
      >
        {isOpen ? "Hide YAML" : "Edit YAML"}
      </Button>

      {isOpen && (
        <div className="mt-2 rounded-lg overflow-hidden border border-line">
          <YamlCodeWindow
            form={d.form}
            yamlError={d.yamlError ?? null}
            setYamlError={(d.setYamlError ?? (() => {})) as (error: string | null) => void}
            compact
          />
        </div>
      )}
    </ViewNodeShell>
  );
}
