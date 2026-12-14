"use client";

import { useMemo } from "react";
import type { PlayBuilderNodeData } from "@/types";
import FlowCanvas from "@/components/features/canvas/flow/FlowCanvas";
import { usePlayBuilderGraph } from "./usePlayBuilderGraph";
import { PlayBuilderToolbar } from "./PlayBuilderToolbar";

type Props = PlayBuilderNodeData;

export default function PlayVisualBuilder(props: Props) {
  const {
    nodeTypes,
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    isValidConnection,
    ensureNode,
    presentNodes,
  } = usePlayBuilderGraph(props);

  const connectedNodes = useMemo(
    () => new Set(edges.filter((e) => e.target === "play").map((e) => e.source)),
    [edges]
  );
  const toolbar = (
    <PlayBuilderToolbar presentNodes={presentNodes} connectedNodes={connectedNodes} onAddNode={ensureNode} />
  );

  return (
    <FlowCanvas
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      isValidConnection={isValidConnection}
      toolbar={toolbar}
      ariaLabel="Play builder: project, inventory, environment and options feeding the play"
    />
  );
}
