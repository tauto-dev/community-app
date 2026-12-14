"use client";

import { useState } from "react";
import { useListKeys } from "@/hooks/useListKeys";
import type { NodeProps } from "@xyflow/react";
import { ActionIcon, Button, MultiSelect, Stack, Text, TextInput, Textarea } from "@mantine/core";
import { HiOutlinePlus, HiOutlineTrash, HiOutlineUserGroup } from "react-icons/hi";
import { HiOutlineNoSymbol } from "react-icons/hi2";
import ViewNodeShell, { type NodeAction } from "@/components/features/canvas/flow/ViewNodeShell";
import {
  dumpGroups,
  parseGroups,
  type InventoryGroup,
} from "@/components/features/canvas/builder/inventory/groups-yaml";

type GroupsNodeData = {
  /** The inventory form: reads `hosts`, writes `groups` (YAML) */
  form: any;
  onRemove?: () => void;
  /** Read-only: the saved groups YAML (inventory viewer) instead of `form` */
  mode?: "view";
  groups?: string;
} & Record<string, unknown>;

/** Read-only list of the groups and their host counts (inventory viewer). */
function GroupsView({ yaml, selected }: { yaml: string; selected?: boolean }) {
  let groups: InventoryGroup[] = [];
  let error: string | null = null;
  try {
    groups = parseGroups(yaml);
  } catch (e) {
    error = e instanceof Error ? e.message : "Invalid groups YAML";
  }
  return (
    <ViewNodeShell
      label="Groups"
      icon={<HiOutlineUserGroup size={14} />}
      accent="teal"
      selected={selected}
      isError={!!error}
      handles={{ source: true }}
    >
      {error ? (
        <Text size="xs" c="red">{error}</Text>
      ) : (
        <Stack gap={4}>
          {groups.map((g) => (
            <Text key={g.name} size="xs" truncate>
              <Text span fw={600}>{g.name}</Text>
              <Text span c="dimmed">
                {" "}· {g.hosts.length} host{g.hosts.length === 1 ? "" : "s"}
                {g.children.length ? `, ${g.children.length} child group${g.children.length === 1 ? "" : "s"}` : ""}
              </Text>
            </Text>
          ))}
        </Stack>
      )}
    </ViewNodeShell>
  );
}

/**
 * Inventory groups, edited as cards instead of YAML. Writes the same YAML the
 * form view's groups editor holds, so either view can be used.
 */
export default function GroupsNode(props: NodeProps) {
  const d = props.data as GroupsNodeData;
  if (d.mode === "view") return <GroupsView yaml={d.groups ?? ""} selected={props.selected} />;
  return <GroupsEditor {...props} />;
}

function GroupsEditor({ data, selected }: NodeProps) {
  const d = data as GroupsNodeData;
  // Read once: the node owns the groups from then on and writes them back.
  const [initial] = useState(() => {
    try {
      return { groups: parseGroups(d.form.values.groups ?? ""), parseError: null };
    } catch (e) {
      return { groups: [], parseError: e instanceof Error ? e.message : "Invalid groups YAML" };
    }
  });
  const parseError = initial.parseError;
  const [groups, setGroups] = useState<InventoryGroup[]>(initial.groups);
  const rowKeys = useListKeys(groups.length);
  const [error, setError] = useState<string | null>(null);
  // Focus the card "Add group" just appended: the list scrolls to it.
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const hosts: string[] = Array.isArray(d.form.values.hosts) ? d.form.values.hosts : [];

  const update = (next: InventoryGroup[]) => {
    setGroups(next);
    try {
      d.form.setFieldValue("groups", dumpGroups(next));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid group variables");
    }
  };
  const change = (index: number, patch: Partial<InventoryGroup>) =>
    update(groups.map((g, i) => (i === index ? { ...g, ...patch } : g)));

  const actions: NodeAction[] = d.onRemove
    ? [{
        label: "Remove all groups",
        icon: <HiOutlineNoSymbol size={14} />,
        color: "orange",
        onClick: (e) => { e.stopPropagation(); d.onRemove!(); },
      }]
    : [];

  return (
    <ViewNodeShell
      label="Groups"
      icon={<HiOutlineUserGroup size={14} />}
      accent="teal"
      selected={selected}
      isError={!!(error || parseError)}
      handles={{ source: true }}
      actions={actions}
    >
      {parseError ? (
        <Text size="xs" c="red" maw={320}>
          {parseError}. Fix the groups in the form view&apos;s YAML editor.
        </Text>
      ) : (
        <Stack gap="xs" className="nodrag nopan nowheel" w={320}>
          {/* Capped so a long list scrolls inside the node instead of growing
              past the canvas, where a new group would open out of view. */}
          <Stack gap="xs" className="max-h-[240px] overflow-y-auto">
            {groups.map((group, index) => (
              <Stack key={rowKeys.keys[index]} gap={6} className="rounded-lg border border-line p-2">
                <div className="flex items-end gap-2">
                  <TextInput
                    size="xs"
                    label="Group"
                    placeholder="web"
                    className="flex-1"
                    autoFocus={index === focusIndex}
                    value={group.name}
                    onChange={(e) => change(index, { name: e.currentTarget.value })}
                  />
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    aria-label={`Remove group ${group.name || index + 1}`}
                    onClick={() => {
                      rowKeys.remove(index);
                      update(groups.filter((_, i) => i !== index));
                    }}
                  >
                    <HiOutlineTrash size={14} />
                  </ActionIcon>
                </div>
                <MultiSelect
                  size="xs"
                  label="Hosts"
                  placeholder={hosts.length ? "Pick hosts" : "Add hosts to the inventory first"}
                  data={Array.from(new Set([...hosts, ...group.hosts]))}
                  value={group.hosts}
                  onChange={(value) => change(index, { hosts: value })}
                />
                <MultiSelect
                  size="xs"
                  label="Child groups"
                  data={groups.map((g) => g.name.trim()).filter((n) => n && n !== group.name.trim())}
                  value={group.children}
                  onChange={(value) => change(index, { children: value })}
                />
                <Textarea
                  size="xs"
                  label="Variables (YAML)"
                  placeholder="http_port: 80"
                  autosize
                  minRows={1}
                  value={group.vars}
                  onChange={(e) => change(index, { vars: e.currentTarget.value })}
                  styles={{ input: { fontFamily: "monospace" } }}
                />
              </Stack>
            ))}
          </Stack>
          {error && <Text size="xs" c="red">{error}</Text>}
          <Button
            size="xs"
            variant="light"
            color="teal"
            leftSection={<HiOutlinePlus size={14} />}
            onClick={() => {
              setFocusIndex(groups.length);
              rowKeys.add();
              update([...groups, { name: "", hosts: [], children: [], vars: "" }]);
            }}
          >
            Add group
          </Button>
        </Stack>
      )}
    </ViewNodeShell>
  );
}
