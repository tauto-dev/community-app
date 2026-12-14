"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useEdgesState, useNodesState, type Edge, type Node, type NodeTypes } from "@xyflow/react";
import { Text, Paper, Stack, Button } from "@mantine/core";

import FlowCanvas from "@/components/features/canvas/flow/FlowCanvas";
import { VpnLegend } from "@/components/features/canvas/flow/VpnIndicator";
import { HiOutlineExclamationCircle, HiOutlineCubeTransparent } from "react-icons/hi";
import HostNode from "../nodes/HostNode";
import InventoryNode from "../nodes/InventoryNode";
import PlayNode from "../nodes/PlayNode";
import RunNode from "../nodes/RunOverviewNode";
import WorkflowNode from "../nodes/WorkflowOverviewNode";
import { useLiveTopology, type TopologyLiveMode } from "./useLiveTopology";
import OverviewToolbar from "./OverviewToolbar";
import { useGlide } from "./useGlide";
import type { TopologyResponse } from "@/types";
import {
  buildFlowGraph,
  filterTopology,
  hasActiveTopologyRuns,
  reconcileEdges,
  reconcileNodes,
  type OverviewMode,
} from "./topologyGraph";

export type { OverviewMode } from "./topologyGraph";

type Props = {
  namespace: string;
};

const nodeName = (node: Node) => `${node.type ?? "item"} ${String((node.data as { name?: unknown })?.name ?? node.id)}`;

/** The graph as text, for screen readers: each node and what it links to. */
function TopologyText({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  if (nodes.length === 0) return <p>No resources to show.</p>;
  return (
    <ul>
      {nodes.map((node) => {
        const links = edges
          .filter((e) => e.source === node.id)
          .map((e) => byId.get(e.target))
          .filter((n): n is Node => Boolean(n));
        return (
          <li key={node.id}>
            {nodeName(node)}
            {links.length > 0 ? `, linked to ${links.map(nodeName).join(", ")}` : ""}
          </li>
        );
      })}
    </ul>
  );
}

const NODE_TYPES: NodeTypes = {
  host: HostNode,
  inventory: InventoryNode,
  play: PlayNode,
  run: RunNode,
  workflow: WorkflowNode,
};

export default function WorkspaceOverviewCanvas({ namespace }: Props) {
  const [mode, setMode] = useState<OverviewMode>("full");

  const { topology, isLoading, isRefetching, error, refetch, liveMode } = useLiveTopology({
    namespace,
  });

  const onRunTriggered = useCallback(() => {
    refetch();
  }, [refetch]);

  const { computedNodes, computedEdges } = useMemo(() => {
    if (!topology) return { computedNodes: [], computedEdges: [] };
    const filtered = filterTopology(topology, mode);
    const { nodes, edges } = buildFlowGraph(filtered, namespace, onRunTriggered);
    return { computedNodes: nodes, computedEdges: edges };
  }, [topology, namespace, mode, onRunTriggered]);

  if (isLoading) {
    return (
      <div className="w-full h-full rounded-lg border border-line-strong overflow-hidden shadow-sm bg-surface">
        <div className="flex items-center justify-center gap-3 h-full">
          <style>{`
            @keyframes spin-smooth {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
            .loader-icon {
              animation: spin-smooth 1.5s cubic-bezier(0.4, 0.0, 0.2, 1) infinite;
            }
          `}</style>
          <div className="loader-icon flex items-center justify-center w-5 h-5 text-brand-500">
            <svg className="w-full h-full" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeOpacity="0.2" />
              <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <Text size="sm" c="dimmed">
            Loading…
          </Text>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full rounded-xl border border-line overflow-hidden shadow-sm">
        <div className="flex items-center justify-center bg-surface h-full">
          <Paper p="xl" radius="md" withBorder className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 max-w-md">
            <Stack align="center" gap="md">
              <HiOutlineExclamationCircle size={48} className="text-red-500" />
              <Text fw={600} size="sm" className="text-red-700 dark:text-red-400">
                Unable to load topology
              </Text>
              <Text size="xs" c="dimmed" ta="center">
                {error}
              </Text>
              <Button
                size="xs"
                variant="light"
                color="red"
                onClick={() => refetch()}
              >
                Retry
              </Button>
            </Stack>
          </Paper>
        </div>
      </div>
    );
  }

  const isEmpty = topology && topology.nodes.hosts.length === 0 && topology.nodes.workflows.length === 0;
  if (!topology || (mode === "full" && isEmpty)) {
    return (
      <div className="w-full h-full rounded-xl border border-line overflow-hidden shadow-sm">
        <div className="flex items-center justify-center bg-surface h-full">
          <Paper p="xl" radius="md" withBorder className="max-w-md">
            <Stack align="center" gap="md">
              <HiOutlineCubeTransparent size={48} className="text-content-muted" />
              <Text fw={600} size="sm" className="text-content-secondary">
                No resources yet
              </Text>
              <Text size="xs" c="dimmed" ta="center">
                Create hosts, inventories, and plays to see the workspace topology.
              </Text>
            </Stack>
          </Paper>
        </div>
      </div>
    );
  }

  const hasActiveRuns = hasActiveTopologyRuns(topology);

  return (
    <WorkspaceOverviewCanvasInner
      key={mode}
      nodes={computedNodes}
      edges={computedEdges}
      mode={mode}
      onModeChange={setMode}
      onRefetch={refetch}
      isRefetching={isRefetching}
      hasActiveRuns={hasActiveRuns}
      liveMode={liveMode}
      truncated={topology.truncated}
    />
  );
}

function WorkspaceOverviewCanvasInner({
  nodes: initialNodes,
  edges: initialEdges,
  mode,
  onModeChange,
  onRefetch,
  isRefetching,
  hasActiveRuns,
  liveMode,
  truncated,
}: {
  nodes: Node[];
  edges: Edge[];
  mode: OverviewMode;
  onModeChange: (mode: OverviewMode) => void;
  onRefetch: () => Promise<TopologyResponse | null>;
  isRefetching: boolean;
  hasActiveRuns: boolean;
  liveMode: TopologyLiveMode;
  /** The API returned only the first nodes of some type. */
  truncated: boolean;
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initialEdges);
  const hasVpn = useMemo(() => edges.some((e) => (e.data as { vpn?: boolean } | undefined)?.vpn), [edges]);

  // Sync fresh poll/refetch data into the existing React Flow instance instead
  // of remounting it — remounting re-triggers <ReactFlow fitView>, which would
  // reset zoom/pan on every poll tick and on every run trigger.
  // Cards follow the layout as runs come and go (gliding there), except the
  // ones the user dragged: those stay where they were dropped.
  const moved = useRef(new Set<string>());
  const shown = useRef(nodes);
  useEffect(() => {
    shown.current = nodes;
  }, [nodes]);
  const glide = useGlide(setNodes);
  useEffect(() => {
    glide(shown.current, reconcileNodes(shown.current, initialNodes, moved.current));
  }, [initialNodes, glide]);
  const rearrange = () => {
    moved.current.clear();
    glide(shown.current, reconcileNodes(shown.current, initialNodes));
  };
  const trackDrags: typeof onNodesChange = (changes) => {
    for (const change of changes) {
      if (change.type === "position" && change.dragging === false) moved.current.add(change.id);
    }
    onNodesChange(changes);
  };

  useEffect(() => {
    setEdges((current) => reconcileEdges(current, initialEdges));
  }, [initialEdges, setEdges]);

  const noActiveRunsOverlay =
    mode === "active" && !hasActiveRuns ? (
      <Paper p="xl" radius="md" withBorder shadow="sm" className="max-w-xs">
        <Stack align="center" gap="md">
          <HiOutlineCubeTransparent size={40} className="text-content-muted" />
          <Text fw={600} size="sm" className="text-content-secondary">
            Nothing in progress right now
          </Text>
          <Text size="xs" c="dimmed" ta="center">
            Active hosts appear here when runs or workflows are in progress.
          </Text>
          <Button size="xs" variant="light" color="violet" onClick={() => onModeChange("full")}>
            Show all hosts
          </Button>
        </Stack>
      </Paper>
    ) : undefined;

  return (
    <FlowCanvas
      nodes={nodes}
      edges={edges}
      nodeTypes={NODE_TYPES}
      onNodesChange={trackDrags}
      refitKey={new Set(initialNodes.map((n) => n.position.x)).size}
      onEdgesChange={onEdgesChange}
      onConnect={() => {}}
      height="100%"
      ariaLabel="Workspace topology: hosts, inventories, plays, runs and workflows"
      description={<TopologyText nodes={nodes} edges={edges} />}
      overlay={noActiveRunsOverlay}
      legend={
        hasVpn || truncated ? (
          <Stack gap={4} align="flex-end">
            {truncated && (
              <Text size="xs" c="dimmed" role="status">
                Large workspace: showing the first 1,000 of each kind.
              </Text>
            )}
            {hasVpn && <VpnLegend />}
          </Stack>
        ) : undefined
      }
      toolbar={
        <OverviewToolbar
          mode={mode}
          onModeChange={onModeChange}
          hasActiveRuns={hasActiveRuns}
          liveMode={liveMode}
          onRefetch={onRefetch}
          isRefetching={isRefetching}
          onRearrange={rearrange}
        />
      }
      fitViewOptions={{ padding: 0.15, maxZoom: 1.0 }}
    />
  );
}
