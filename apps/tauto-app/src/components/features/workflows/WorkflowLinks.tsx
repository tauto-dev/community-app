"use client";

import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";
import { ActionIcon, Button, Collapse, Group, SegmentedControl, Select, Stack, Text, Tooltip } from "@mantine/core";
import {
  HiOutlineChevronDown,
  HiOutlineInformationCircle,
  HiOutlinePlus,
  HiOutlineSwitchHorizontal,
  HiOutlineTrash,
} from "react-icons/hi";
import type { WorkflowEdgeInput } from "@/types";
import { firstFreePair, linkRefusal } from "./workflowChecks";
import { Condition, CONDITIONS } from "./conditions";

/** One link's condition, with what it means; used in the list and when a link is selected on the canvas. */
export function ConditionField({
  value,
  onChange,
  withHint = false,
}: {
  value: Condition;
  onChange: (value: Condition) => void;
  withHint?: boolean;
}) {
  return (
    <Stack gap={4}>
      <SegmentedControl
        data={CONDITIONS.map(({ value: v, label }) => ({ value: v, label }))}
        value={value}
        onChange={(v) => onChange(v as Condition)}
        aria-label="Run the next step"
      />
      {withHint && <Text size="xs" c="dimmed">{CONDITIONS.find((c) => c.value === value)?.hint}</Text>}
    </Stack>
  );
}

/** The link selected on the canvas, in the inspector: when it runs, or remove it. */
export function LinkForm({
  edge,
  onChange,
  onRemove,
}: {
  edge: WorkflowEdgeInput;
  onChange: (patch: Partial<WorkflowEdgeInput>) => void;
  onRemove: () => void;
}) {
  return (
    <Stack gap="sm">
      <Group justify="space-between" wrap="nowrap">
        <Group gap={6} wrap="nowrap">
          <HiOutlineSwitchHorizontal size={16} />
          <Text size="sm" fw={600}>
            Link
          </Text>
        </Group>
        <Tooltip label="Remove link" withArrow>
          <ActionIcon variant="subtle" color="red" aria-label="Remove link" onClick={onRemove}>
            <HiOutlineTrash size={16} />
          </ActionIcon>
        </Tooltip>
      </Group>
      <Text size="sm" ff="monospace">
        {edge.source} → {edge.target}
      </Text>
      <Stack gap={4}>
        <Text size="sm" fw={500}>
          Run the next step
        </Text>
        <ConditionField value={edge.condition ?? "success"} onChange={(condition) => onChange({ condition })} withHint />
      </Stack>
    </Stack>
  );
}

/**
 * The links as a list: the way to link steps without dragging (keyboard,
 * single pointer). A choice that would link a step to itself, link two steps
 * twice or make a loop is disabled, with the reason.
 */
export default function WorkflowLinks({
  keys,
  edges,
  setEdges,
}: {
  keys: string[];
  edges: WorkflowEdgeInput[];
  setEdges: Dispatch<SetStateAction<WorkflowEdgeInput[]>>;
}) {
  const [open, setOpen] = useState(false);
  const updateEdge = (index: number, patch: Partial<WorkflowEdgeInput>) =>
    setEdges((es) => es.map((e, i) => (i === index ? { ...e, ...patch } : e)));
  const free = firstFreePair(keys, edges);
  // Options for one end of link `index`: each other step, disabled with why it can't be linked.
  const options = (index: number, end: "source" | "target") => {
    const others = edges.filter((_, i) => i !== index);
    const edge = edges[index]!;
    return keys.map((key) => {
      const [source, target] = end === "source" ? [key, edge.target] : [edge.source, key];
      const refusal = key === edge[end] ? null : linkRefusal(others, source, target);
      return { value: key, label: refusal ? `${key} (${refusal.toLowerCase()})` : key, disabled: Boolean(refusal) };
    });
  };

  return (
    <Stack gap="xs">
      <Group justify="space-between">
        <Group gap={4}>
          <Button
            variant="subtle"
            color="gray"
            size="compact-sm"
            rightSection={
              <HiOutlineChevronDown size={14} style={{ transform: open ? "rotate(180deg)" : undefined }} />
            }
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
          >
            Links ({edges.length})
          </Button>
          <Tooltip
            multiline
            maw={260}
            label="The links as a list: the same edits as on the canvas, without dragging (keyboard friendly)."
          >
            <ActionIcon variant="subtle" color="gray" size="sm" aria-label="About links">
              <HiOutlineInformationCircle size={16} />
            </ActionIcon>
          </Tooltip>
        </Group>
        <Button
          size="xs"
          variant="light"
          leftSection={<HiOutlinePlus size={14} />}
          onClick={() => {
            if (!free) return;
            setEdges((es) => [...es, { source: free[0], target: free[1], condition: "success" }]);
            setOpen(true);
          }}
          disabled={!free}
          title={free ? undefined : keys.length < 2 ? "Add two steps first" : "Every pair of steps is already linked"}
        >
          Link
        </Button>
      </Group>
      <Collapse expanded={open}>
        <Stack gap="xs">
          {edges.length === 0 && keys.length > 1 && (
            <Text size="xs" c="dimmed">
              No links: every step starts at once when the workflow runs.
            </Text>
          )}
          {edges.map((edge, index) => (
            // A pair of steps is linked at most once (linkRefusal), so the ends identify the link.
            <Group key={`${edge.source}->${edge.target}`} align="flex-end" wrap="wrap">
              <Select
                label="After"
                data={options(index, "source")}
                value={edge.source}
                onChange={(value) => value && updateEdge(index, { source: value })}
                allowDeselect={false}
              />
              <ConditionField
                value={edge.condition ?? "success"}
                onChange={(condition) => updateEdge(index, { condition })}
              />
              <Select
                label="Run"
                data={options(index, "target")}
                value={edge.target}
                onChange={(value) => value && updateEdge(index, { target: value })}
                allowDeselect={false}
              />
              <ActionIcon
                variant="subtle"
                color="red"
                mb={6}
                aria-label={`Remove link ${edge.source} to ${edge.target}`}
                onClick={() => setEdges((es) => es.filter((_, i) => i !== index))}
              >
                <HiOutlineTrash size={16} />
              </ActionIcon>
            </Group>
          ))}
        </Stack>
      </Collapse>
    </Stack>
  );
}
