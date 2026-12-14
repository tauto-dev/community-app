"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useEdgesState, useNodesState, type Edge, type Node, type NodeTypes } from "@xyflow/react";
import { Button, Text } from "@mantine/core";
import { HiOutlinePlus } from "react-icons/hi";

import type { InventoryBuilderNodeData } from "@/types";
import {
  EXTRAS,
  EXTRA_FIELD,
  isExtraId,
  newHostNodeId,
  selectedHosts,
  noopChangeHost,
  noopRemoveHost,
  type ExtraId,
  type HostCardNodeData,
} from "./inventoryBuilderNodes";
import FlowCanvas from "@/components/features/canvas/flow/FlowCanvas";
import { InventoryNode, HostNode, EnvironmentNode, GroupsNode, KnownHostsNode } from "@/components/features/canvas/nodes";

type Props = InventoryBuilderNodeData;

export default function InventoryVisualBuilder(props: Props) {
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

  const initialNodes = useMemo(() => {
    const hostValues = Array.isArray(props.form.values.hosts) ? props.form.values.hosts : [];
    const initialHostIds = hostValues.map(() => newHostNodeId());

    const inventory: Node<InventoryBuilderNodeData> = {
      id: "inventory",
      type: "inventory",
      position: { x: 520, y: 220 },
      dragHandle: ".flow-node-drag-handle",
      data: props,
    };

    const hostNodes: Array<Node<HostCardNodeData>> = initialHostIds.map((id, idx) => {
      const y = 80 + idx * 130;
      return {
        id,
        type: "host",
        position: { x: 60, y },
        dragHandle: ".flow-node-drag-handle",
        data: {
          mode: "select" as const,
          hostId: id,
          hosts: props.hosts,
          value: hostValues[idx] ?? "",
          onChangeHost: noopChangeHost,
          onRemoveHost: noopRemoveHost,
        },
      };
    });

    return [inventory, ...hostNodes] as Array<Node<any>>;
  }, [props]);

  const initialEdges: Edge[] = useMemo(() => {
    return initialNodes.flatMap((n) =>
      n.type === "host"
        ? [{
            id: `${n.id}->inventory`,
            source: n.id,
            sourceHandle: "out",
            target: "inventory",
            targetHandle: "in",
            animated: true,
          }]
        : []
    );
  }, [initialNodes]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initialEdges);

  const [yamlError, setYamlError] = useState("");

  const syncFormHosts = useCallback(
    (nextNodes: Array<Node<any>>) => {
      props.form.setFieldValue("hosts", selectedHosts(nextNodes));
    },
    [props.form]
  );

  const onChangeHost = useCallback(
    (hostId: string, value: string) => {
      setNodes((curr) => {
        const next = curr.map((n) => {
          if (n.id !== hostId) return n;
          return {
            ...n,
            data: {
              ...(n.data as HostCardNodeData),
              value,
            },
          };
        });
        queueMicrotask(() => syncFormHosts(next));
        return next;
      });
    },
    [setNodes, syncFormHosts]
  );

  const onRemoveHost = useCallback(
    (hostId: string) => {
      setNodes((curr) => {
        const next = curr.filter((n) => n.id !== hostId);
        queueMicrotask(() => syncFormHosts(next));
        return next;
      });
      setEdges((curr) => curr.filter((e) => e.id !== `${hostId}->inventory`));
    },
    [setEdges, setNodes, syncFormHosts]
  );

  /** Detaching an extra card clears the form field it owned. */
  const detachExtra = useCallback(
    (id: ExtraId) => {
      setNodes((prev) => prev.filter((n) => n.id !== id));
      setEdges((prev) => prev.filter((e) => e.id !== `${id}->inventory`));
      props.form.setFieldValue(EXTRA_FIELD[id], "");
    },
    [props.form, setEdges, setNodes]
  );

  const extraData = useCallback(
    (id: ExtraId) => {
      const onRemove = () => detachExtra(id);
      if (id === "environment") return { mode: "edit", form: props.form, yamlError, setYamlError, onRemove };
      if (id === "groups") return { form: props.form, onRemove };
      return { mode: "edit", form: props.form, onRemove };
    },
    [detachExtra, props.form, yamlError]
  );

  const attachExtra = useCallback(
    (id: ExtraId) => {
      setNodes((prev) => {
        if (prev.some((n) => n.id === id)) return prev;
        // The environment goes below the host cards, the others right of the inventory.
        const hostCount = prev.filter((n) => n.type === "host").length;
        const position =
          id === "environment"
            ? { x: 60, y: 80 + Math.max(hostCount, 1) * 130 }
            : { x: 940, y: id === "groups" ? 80 : 420 };
        return prev.concat({ id, type: id, position, dragHandle: ".flow-node-drag-handle", data: extraData(id) });
      });
      setEdges((prev) =>
        prev.some((e) => e.id === `${id}->inventory`)
          ? prev
          : prev.concat({
              id: `${id}->inventory`,
              source: id,
              sourceHandle: "out",
              target: "inventory",
              targetHandle: "in",
              animated: true,
            })
      );
    },
    [extraData, setEdges, setNodes]
  );

  // Keep node `data` in sync with latest props without resetting positions.
  useEffect(() => {
    setNodes((prev) => {
      const selectedSet = new Set(selectedHosts(prev));

      return prev.map((n) => {
        if (n.id === "inventory") {
          return { ...n, data: props };
        }

        if (isExtraId(n.id)) {
          return { ...n, data: extraData(n.id) };
        }

        const hostNode = n as Node<HostCardNodeData>;
        const currentValue = String(hostNode.data.value ?? "");
        const availableHosts = (props.hosts ?? []).filter(
          (h) => h === currentValue || !selectedSet.has(h)
        );

        return {
          ...hostNode,
          data: {
            ...hostNode.data,
            mode: "select" as const,
            hosts: availableHosts,
            onChangeHost,
            onRemoveHost,
          },
        };
      });
    });
  }, [onChangeHost, onRemoveHost, props, extraData, setNodes]);

  // Ensure edges stay in sync
  useEffect(() => {
    setEdges((prev) => (prev.length ? prev : initialEdges));
  }, [initialEdges, setEdges]);

  // A saved (or form-view) value shows as its card.
  const filled = EXTRAS.filter((e) => props.form.values[e.field]?.trim()).map((e) => e.id).join(",");
  useEffect(() => {
    for (const id of filled.split(",")) if (isExtraId(id)) attachExtra(id);
  }, [attachExtra, filled]);

  const present = new Set(nodes.map((n) => n.id));

  const addHostCard = () => {
    const id = newHostNodeId();
    const existing = nodes.filter((n) => n.type === "host");
    const y = 80 + existing.length * 130;

    const alreadySelected = new Set(selectedHosts(existing));
    const availableHosts = (props.hosts ?? []).filter((h) => !alreadySelected.has(h));

    setNodes((prev) =>
      prev.concat({
        id,
        type: "host",
        position: { x: 60, y },
        dragHandle: ".flow-node-drag-handle",
        data: {
          mode: "select" as const,
          hostId: id,
          hosts: availableHosts,
          value: "",
          onChangeHost,
          onRemoveHost,
        } satisfies HostCardNodeData,
      })
    );

    setEdges((prev) =>
      prev.concat({
        id: `${id}->inventory`,
        source: id,
        sourceHandle: "out",
        target: "inventory",
        targetHandle: "in",
        animated: true,
      })
    );
  };

  return (
    <FlowCanvas
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={() => {}}
      toolbar={
        <div className="flex gap-2 items-center">
          <Button
            size="xs"
            variant="light"
            color="violet"
            onClick={addHostCard}
            aria-label="Add host"
          >
            <span className="inline-flex items-center gap-2">
              <HiOutlinePlus size={16} />
              <span>Host</span>
            </span>
          </Button>
          {EXTRAS.filter((e) => !present.has(e.id)).map((e) => (
            <Button key={e.id} size="xs" variant="light" color="violet" onClick={() => attachExtra(e.id)} aria-label={e.ariaLabel}>
              <span className="inline-flex items-center gap-2">
                <HiOutlinePlus size={16} />
                <span>{e.label}</span>
              </span>
            </Button>
          ))}
          <Text size="xs" c="dimmed">
            One card per selected host
          </Text>
        </div>
      }
    />
  );
}
