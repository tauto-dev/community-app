import type { NodeProps } from "@xyflow/react";
import { Select, TextInput } from "@mantine/core";
import { HiOutlineCollection } from "react-icons/hi";
import { HiOutlineNoSymbol } from "react-icons/hi2";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/config/constants";
import ViewNodeShell from "@/components/features/canvas/flow/ViewNodeShell";
import { makeEditDeleteActions } from "./OverviewNodeShell";
import type { AccentColor, NodeAction, ViewNodeShellProps } from "@/components/features/canvas/flow/ViewNodeShell";

/**
 * Unified inventory node.
 *
 * mode "display" — read-only card (overview, inventory viewer).
 *   Pass `interactive: true` + `namespace` for click navigation & actions.
 *
 * mode "form"    — TextInputs for name/description (inventory builder).
 *
 * mode "select"  — Select dropdown to pick inventory (play builder).
 *
 * mode "view"    — read-only inventory ref with Open link (play viewer).
 */
type InventoryNodeData = {
  mode?: "display" | "form" | "select" | "view";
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

  // Select mode
  inventories?: string[];
  onRemove?: () => void;

  // View mode
  entity?: Record<string, any>;
} & Record<string, unknown>;

type ModeProps = { d: InventoryNodeData; selected: boolean };

/** Form mode (inventory builder). */
function InventoryFormNode({ d, selected }: ModeProps) {
  return (
    <ViewNodeShell
      label="Inventory"
      icon={<HiOutlineCollection size={14} />}
      accent={d.accent ?? "violet"}
      selected={selected}
      handles={d.handles ?? { target: true }}
    >
      <div className="space-y-3 pt-1">
        <TextInput
          name="name"
          label="Name"
          placeholder="Inventory name"
          disabled={d.isUpdateForm}
          {...d.form.getInputProps("name")}
          classNames={{ input: "nopan" }}
          required
        />
        <TextInput
          name="description"
          label="Description"
          placeholder="Inventory description"
          {...d.form.getInputProps("description")}
          classNames={{ input: "nopan" }}
        />
      </div>
    </ViewNodeShell>
  );
}

/** Select mode (play builder). */
function InventorySelectNode({ d, selected }: ModeProps) {
  const actions: NodeAction[] = d.onRemove
    ? [{ label: "Detach inventory", icon: <HiOutlineNoSymbol size={14} />, color: "orange", onClick: (e) => { e.stopPropagation(); d.onRemove!(); } }]
    : [];

  return (
    <ViewNodeShell
      label="Inventory"
      icon={<HiOutlineCollection size={14} />}
      accent={d.accent ?? "green"}
      selected={selected}
      isError={!d.form?.values?.inventory}
      handles={d.handles ?? { source: true }}
      actions={actions}
    >
      <Select
        name="inventory"
        label="Inventory"
        placeholder="Pick your inventory"
        data={d.inventories || []}
        searchable
        nothingFoundMessage="No matching inventory found..."
        {...d.form.getInputProps("inventory")}
        classNames={{ input: "nopan" }}
        comboboxProps={{ withinPortal: true }}
      />
    </ViewNodeShell>
  );
}

/** View mode (play viewer: clickable read-only ref). */
function InventoryViewNode({ d, selected }: ModeProps) {
  const router = useRouter();
  const inventoryName = d.entity?.inventory ? String(d.entity.inventory) : "";

  return (
    <ViewNodeShell
      label="Inventory"
      icon={<HiOutlineCollection size={14} />}
      accent={d.accent ?? "green"}
      selected={selected}
      handles={d.handles ?? { source: true }}
      name={inventoryName || "—"}
      onClick={inventoryName && d.namespace ? () => router.push(ROUTES.entityGet(d.namespace!, "inventories", inventoryName)) : undefined}
    />
  );
}

/** Display mode (overview, inventory viewer). */
function InventoryDisplayNode({ d, selected }: ModeProps) {
  const router = useRouter();
  const interactive = d.interactive && d.namespace;
  const actions: NodeAction[] | undefined = interactive
    ? makeEditDeleteActions(router, d.namespace!, "inventories", d.name!)
    : undefined;

  const handles = d.handles ?? (interactive
    ? { source: true, target: true }
    : { target: true });

  return (
    <ViewNodeShell
      label="Inventory"
      icon={<HiOutlineCollection size={14} />}
      accent={d.accent ?? (interactive ? "blue" : "violet")}
      selected={selected}
      onClick={interactive ? () => router.push(ROUTES.entityGet(d.namespace!, "inventories", d.name!)) : undefined}
      actions={actions}
      handles={handles}
      name={d.name}
      description={d.description}
    />
  );
}

const MODES = {
  form: InventoryFormNode,
  select: InventorySelectNode,
  view: InventoryViewNode,
  display: InventoryDisplayNode,
};

export default function InventoryNode({ data, selected }: NodeProps) {
  const d = data as InventoryNodeData;
  const Mode = MODES[d.mode ?? "display"];
  return <Mode d={d} selected={selected} />;
}
