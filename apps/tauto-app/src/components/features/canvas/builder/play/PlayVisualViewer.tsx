"use client";

import { useMemo } from "react";
import { useEdgesState, useNodesState, type Edge, type Node, type NodeTypes } from "@xyflow/react";
import { Text } from "@mantine/core";

import FlowCanvas from "@/components/features/canvas/flow/FlowCanvas";
import {
  PlayNode,
  ProjectNode,
  InventoryNode,
  EnvironmentNode,
  PlaySettingsNode,
} from "@/components/features/canvas/nodes";
import {
  isDefaultPlaySettings,
  type PlaySettingsKind,
} from "@/components/features/canvas/nodes/play-settings-summary";
import { POSITION, TARGET_HANDLE } from "./playBuilderNodes";

const SETTINGS_KINDS: PlaySettingsKind[] = ["ansible-options", "infrastructure", "launch-locks", "survey"];
const BASE_HANDLES = [
  { id: "project-in", handleClass: "!bg-blue-500 dark:!bg-blue-400" },
  { id: "inventory-in", handleClass: "!bg-green-500 dark:!bg-green-400" },
  { id: "env-in", handleClass: "!bg-amber-500 dark:!bg-amber-400" },
];

type Props = {
  namespace: string;
  name: string;
  entity: Record<string, any>;
};

export default function PlayVisualViewer({ namespace, name, entity }: Props) {
  const nodeTypes: NodeTypes = useMemo(
    () => ({
      play: PlayNode,
      project: ProjectNode,
      inventory: InventoryNode,
      environment: EnvironmentNode,
      settings: PlaySettingsNode,
    }),
    []
  );

  // Only settings that differ from a new play's get a node.
  const settings = useMemo(
    () => SETTINGS_KINDS.filter((kind) => !isDefaultPlaySettings(kind, entity)),
    [entity]
  );

  const initialNodes: Node[] = useMemo(
    () => [
      {
        id: "play",
        type: "play",
        position: { x: 520, y: 200 },
        dragHandle: ".flow-node-drag-handle",
        data: {
          name: entity.name ?? name,
          description: entity.description,
          namespace,
          handles: {
            target: [...BASE_HANDLES, ...settings.map((kind) => ({ id: TARGET_HANDLE[kind] }))].map((h, i, all) => ({
              ...h,
              style: { top: `${((i + 1) * 100) / (all.length + 1)}%` },
            })),
          },
        },
      },
      {
        id: "project",
        type: "project",
        position: { x: 60, y: 80 },
        dragHandle: ".flow-node-drag-handle",
        data: { mode: "view", entity, namespace, name },
      },
      {
        id: "inventory",
        type: "inventory",
        position: { x: 60, y: 280 },
        dragHandle: ".flow-node-drag-handle",
        data: { mode: "view", entity, namespace, name },
      },
      {
        id: "environment",
        type: "environment",
        position: { x: 60, y: 480 },
        dragHandle: ".flow-node-drag-handle",
        data: { mode: "view", entity, namespace, name },
      },
      ...settings.map((kind) => ({
        id: kind,
        type: "settings",
        position: POSITION[kind],
        dragHandle: ".flow-node-drag-handle",
        data: { kind, values: entity },
      })),
    ],
    [entity, name, namespace, settings]
  );

  const initialEdges: Edge[] = useMemo(
    () => [
      {
        id: "project->play",
        source: "project",
        sourceHandle: "out",
        target: "play",
        targetHandle: "project-in",
        animated: true,
      },
      {
        id: "inventory->play",
        source: "inventory",
        sourceHandle: "out",
        target: "play",
        targetHandle: "inventory-in",
        animated: true,
      },
      {
        id: "environment->play",
        source: "environment",
        sourceHandle: "out",
        target: "play",
        targetHandle: "env-in",
        animated: true,
      },
      ...settings.map((kind) => ({
        id: `${kind}->play`,
        source: kind,
        sourceHandle: "out",
        target: "play",
        targetHandle: TARGET_HANDLE[kind],
        animated: true,
      })),
    ],
    [settings]
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState<Edge>(initialEdges);

  return (
    <FlowCanvas
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={() => {}}
      toolbar={
        <Text size="xs" c="dimmed">
          Read-only dependency view
        </Text>
      }
    />
  );
}
