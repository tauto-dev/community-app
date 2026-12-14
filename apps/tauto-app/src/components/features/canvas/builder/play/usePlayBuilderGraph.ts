"use client";

import { useCallback, useEffect, useMemo } from "react";
import {
  addEdge,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type Connection,
  type IsValidConnection,
  type NodeTypes,
} from "@xyflow/react";

import type { PlayBuilderNodeData } from "@/types";
import {
  PlayNode,
  ProjectNode,
  InventoryNode,
  EnvironmentNode,
  AnsibleOptionsNode,
  PlaySettingsNode,
} from "@/components/features/canvas/nodes";
import { isDefaultPlaySettings } from "@/components/features/canvas/nodes/play-settings-summary";
import {
  FIELD_DEFAULTS,
  POSITION,
  SETTINGS_NODE_IDS,
  TARGET_HANDLE,
  isSourceNodeId,
  type SourceNodeId,
} from "./playBuilderNodes";

export { SOURCE_NODE_IDS, isSourceNodeId, type SourceNodeId } from "./playBuilderNodes";

type PlayNodeData = PlayBuilderNodeData & {
  mode?: string;
  onRemove?: () => void;
};

/** Manages the play builder's xyflow node/edge graph, kept in sync with form state. */
export function usePlayBuilderGraph(props: PlayBuilderNodeData) {
  const nodeTypes: NodeTypes = useMemo(
    () => ({
      project: ProjectNode,
      inventory: InventoryNode,
      environment: EnvironmentNode,
      play: PlayNode,
      "ansible-options": AnsibleOptionsNode,
      infrastructure: PlaySettingsNode,
      "launch-locks": PlaySettingsNode,
      survey: PlaySettingsNode,
    }),
    []
  );

  const sharedNodeData = useMemo<PlayBuilderNodeData>(
    () => ({
      form: props.form,
      inventories: props.inventories,
      projects: props.projects,
      namespace: props.namespace,
      isUpdateForm: props.isUpdateForm,
      yamlError: props.yamlError,
      setYamlError: props.setYamlError,
      ansibleVersions: props.ansibleVersions,
      connectedNetworks: props.connectedNetworks,
      runners: props.runners,
      vaultCredentials: props.vaultCredentials,
    }),
    [
      props.connectedNetworks,
      props.runners,
      props.vaultCredentials,
      props.form,
      props.inventories,
      props.isUpdateForm,
      props.namespace,
      props.projects,
      props.setYamlError,
      props.yamlError,
      props.ansibleVersions,
    ]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState<Node<PlayNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  const removeNode = useCallback(
    (nodeId: SourceNodeId) => {
      setNodes((prev) => prev.filter((n) => n.id !== nodeId));
      setEdges((prev) => prev.filter((e) => e.source !== nodeId && e.target !== nodeId));

      props.form.setValues(FIELD_DEFAULTS[nodeId]);
    },
    [props.form, setEdges, setNodes]
  );

  const nodeDataById = useMemo<Record<"play" | SourceNodeId, PlayNodeData>>(
    () => ({
      // mode "form" renders the builder variant of PlayNode, which exposes a
      // target handle per source node (TARGET_HANDLE) — the display variant
      // only has project/inventory/env and would break the other edges.
      play: { ...sharedNodeData, mode: "form" },
      project: {
        ...sharedNodeData,
        mode: "select",
        onRemove: () => removeNode("project"),
      },
      inventory: {
        ...sharedNodeData,
        mode: "select",
        onRemove: () => removeNode("inventory"),
      },
      environment: {
        ...sharedNodeData,
        mode: "edit",
        onRemove: () => removeNode("environment"),
      },
      "ansible-options": {
        ...sharedNodeData,
        onRemove: () => removeNode("ansible-options"),
      },
      ...Object.fromEntries(
        SETTINGS_NODE_IDS.map((kind) => [kind, { ...sharedNodeData, kind, onRemove: () => removeNode(kind) }])
      ),
    }) as Record<"play" | SourceNodeId, PlayNodeData>,
    [removeNode, sharedNodeData]
  );

  const initialNodes: Node<PlayNodeData>[] = useMemo(
    () => [
      {
        id: "play",
        type: "play",
        position: { x: 520, y: 200 },
        dragHandle: ".flow-node-drag-handle",
        data: nodeDataById.play,
      },
    ],
    [nodeDataById]
  );

  useEffect(() => {
    setNodes((prev) => (prev.length === 0 ? initialNodes : prev));
  }, [initialNodes, setNodes]);

  const presentNodes = useMemo(() => {
    const ids = new Set<SourceNodeId>();
    for (const n of nodes) {
      if (isSourceNodeId(n.id)) ids.add(n.id);
    }
    return ids;
  }, [nodes]);

  const ensureEdgeToPlay = useCallback(
    (source: SourceNodeId) => {
      const id = `${source}->play`;
      setEdges((prev) => {
        if (prev.some((e) => e.id === id)) return prev;
        return prev.concat({
          id,
          source,
          sourceHandle: "out",
          target: "play",
          targetHandle: TARGET_HANDLE[source],
          animated: true,
        });
      });
    },
    [setEdges]
  );

  const ensureNode = useCallback(
    (source: SourceNodeId) => {
      setNodes((prev) => {
        if (prev.some((n) => n.id === source)) return prev;

        const modeByType: Partial<Record<SourceNodeId, string>> = {
          project: "select",
          inventory: "select",
          environment: "edit",
        };

        return prev.concat({
          id: source,
          type: source,
          position: POSITION[source],
          dragHandle: ".flow-node-drag-handle",
          data: modeByType[source]
            ? { ...nodeDataById[source], mode: modeByType[source] }
            : nodeDataById[source],
        });
      });

      ensureEdgeToPlay(source);
    },
    [ensureEdgeToPlay, nodeDataById, setNodes]
  );

  const isValidConnection = useCallback<IsValidConnection<Edge>>(
    (conn) => {
      const source = conn.source;
      const target = conn.target;
      const sourceHandle = conn.sourceHandle ?? null;
      const targetHandle = conn.targetHandle ?? null;

      if (!source || !target) return false;
      if (source === target) return false;

      if (target !== "play") return false;
      if (!isSourceNodeId(source)) return false;

      if (targetHandle !== TARGET_HANDLE[source]) {
        return false;
      }

      const isDuplicate = edges.some(
        (e) =>
          e.source === source &&
          e.target === target &&
          (e.sourceHandle ?? null) === sourceHandle &&
          (e.targetHandle ?? null) === targetHandle
      );

      return !isDuplicate;
    },
    [edges]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            animated: true,
          },
          eds
        )
      );
    },
    [setEdges]
  );

  // Keep node `data` in sync with latest props without resetting positions.
  useEffect(() => {
    setNodes((prev) => {
      let changed = false;
      const next = prev.map((node) => {
        const desiredData = nodeDataById[node.id as keyof typeof nodeDataById];
        if (!desiredData || node.data === desiredData) {
          return node;
        }

        changed = true;
        return { ...node, data: desiredData };
      });

      return changed ? next : prev;
    });
  }, [nodeDataById, setNodes]);

  const values = props.form.values;
  const hasConfiguredAnsibleOptions = !isDefaultPlaySettings("ansible-options", values);
  const hasInfrastructure = !isDefaultPlaySettings("infrastructure", values);
  const hasLaunchLocks = !isDefaultPlaySettings("launch-locks", values);
  const hasSurvey = !isDefaultPlaySettings("survey", values);

  // Keep visual nodes aligned with form state (if user sets values in classic form)
  useEffect(() => {
    if (props.form.values.project) ensureNode("project");
    if (props.form.values.inventory) ensureNode("inventory");
    if (props.form.values.environment && props.form.values.environment.trim()) ensureNode("environment");
    if (hasConfiguredAnsibleOptions) ensureNode("ansible-options");
    if (hasInfrastructure) ensureNode("infrastructure");
    if (hasLaunchLocks) ensureNode("launch-locks");
    if (hasSurvey) ensureNode("survey");
  }, [
    ensureNode,
    hasConfiguredAnsibleOptions,
    hasInfrastructure,
    hasLaunchLocks,
    hasSurvey,
    props.form.values.environment,
    props.form.values.inventory,
    props.form.values.project,
  ]);

  return {
    nodeTypes,
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    isValidConnection,
    ensureNode,
    presentNodes,
  };
}
