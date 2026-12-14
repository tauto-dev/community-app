"use client";

import { useMemo } from "react";
import { useEdgesState, useNodesState, type Edge, type Node, type NodeTypes } from "@xyflow/react";
import { Text } from "@mantine/core";

import FlowCanvas from "@/components/features/canvas/flow/FlowCanvas";
import { InventoryNode, HostNode, EnvironmentNode, GroupsNode, KnownHostsNode } from "@/components/features/canvas/nodes";

type Props = {
  namespace: string;
  entity: Record<string, any>;
};

export default function InventoryVisualViewer({ namespace, entity }: Props) {
  const nodeTypes: NodeTypes = useMemo(
    () => ({
      inventory: InventoryNode,
      host: HostNode,
      environment: EnvironmentNode,
      groups: GroupsNode,
      "known-hosts": KnownHostsNode,
    }),
    []
  );

  const hosts: string[] = useMemo(
    () => (Array.isArray(entity?.hosts) ? (entity.hosts as any[]).map((h) => String(h)) : []),
    [entity]
  );

  const initialNodes: Array<Node<any>> = useMemo(() => {
    const inventoryNode: Node = {
      id: "inventory",
      type: "inventory",
      position: { x: 520, y: 220 },
      dragHandle: ".flow-node-drag-handle",
      data: {
        name: String(entity?.name ?? ""),
        description: entity?.description ? String(entity.description) : undefined,
        namespace,
      },
    };

    const hostNodes: Node[] = hosts.map((host, idx) => ({
      id: `host-${idx}`,
      type: "host",
      position: { x: 60, y: 80 + idx * 110 },
      dragHandle: ".flow-node-drag-handle",
      data: { name: host, namespace },
    }));

    // Same places as the builder puts them.
    const extras: Node[] = [];
    if (typeof entity?.environment === "string" && entity.environment.trim()) {
      extras.push({
        id: "environment",
        type: "environment",
        position: { x: 60, y: 80 + Math.max(hosts.length, 1) * 110 },
        dragHandle: ".flow-node-drag-handle",
        data: { mode: "view", entity, namespace },
      });
    }
    if (typeof entity?.groups === "string" && entity.groups.trim()) {
      extras.push({
        id: "groups",
        type: "groups",
        position: { x: 940, y: 80 },
        dragHandle: ".flow-node-drag-handle",
        data: { mode: "view", groups: entity.groups },
      });
    }
    if (typeof entity?.known_hosts === "string" && entity.known_hosts.trim()) {
      extras.push({
        id: "known-hosts",
        type: "known-hosts",
        position: { x: 940, y: 420 },
        dragHandle: ".flow-node-drag-handle",
        data: { mode: "view", knownHosts: entity.known_hosts },
      });
    }

    return [inventoryNode, ...hostNodes, ...extras];
  }, [entity, hosts, namespace]);

  const initialEdges: Edge[] = useMemo(
    () =>
      initialNodes
        .filter((n) => n.id !== "inventory")
        .map((n) => ({
          id: `${n.id}->inventory`,
          source: n.id,
          sourceHandle: "out",
          target: "inventory",
          targetHandle: "in",
          animated: true,
        })),
    [initialNodes]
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
