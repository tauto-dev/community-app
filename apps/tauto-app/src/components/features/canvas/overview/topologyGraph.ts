import type { Edge, Node } from "@xyflow/react";

import { brandVar } from "@tauto/ui/tokens";
import { vpnEdgeProps } from "@/components/features/canvas/flow/vpnEdge";
import type { ConnectedNetworkType, TopologyEdge, TopologyResponse, TopologyWorkflow } from "@/types";
import { placeNewNodes } from "./collisionPlacement";
import { applyDagreLayout } from "./layout";

const ACTIVE_STATUSES = new Set(["pending", "running"]);

export type OverviewMode = "active" | "full";

const isActiveWorkflow = (workflow: TopologyWorkflow) => workflow.status !== "idle";

/** Something is in progress: a pending/running run, or a workflow that runs or waits. */
export function hasActiveTopologyRuns(topology: TopologyResponse): boolean {
  return (
    topology.nodes.runs.some((run) => ACTIVE_STATUSES.has(run.status)) ||
    topology.nodes.workflows.some(isActiveWorkflow)
  );
}

export function filterTopology(
  topology: TopologyResponse,
  mode: OverviewMode,
): TopologyResponse {
  if (mode === "full") return topology;

  const activeRunIds = new Set(
    topology.nodes.runs.flatMap((run) =>
      ACTIVE_STATUSES.has(run.status) ? [run.id] : [],
    ),
  );
  const activeWorkflowIds = new Set(
    topology.nodes.workflows.flatMap((workflow) =>
      isActiveWorkflow(workflow) ? [workflow.id] : [],
    ),
  );
  const activePlayIds = new Set<number>();
  const activeInventoryIds = new Set<number>();
  const activeHostIds = new Set<number>();

  for (const edge of topology.edges) {
    if (
      edge.relation === "executed_as" &&
      activeRunIds.has(edge.target_id)
    ) {
      activePlayIds.add(edge.source_id);
    }
    // A running workflow keeps its step plays (and what they run on) in view.
    if (edge.relation === "step_of" && activeWorkflowIds.has(edge.target_id)) {
      activePlayIds.add(edge.source_id);
    }
  }
  for (const edge of topology.edges) {
    if (
      edge.relation === "used_by_play" &&
      activePlayIds.has(edge.target_id)
    ) {
      activeInventoryIds.add(edge.source_id);
    }
  }
  for (const edge of topology.edges) {
    if (
      edge.relation === "member_of" &&
      activeInventoryIds.has(edge.target_id)
    ) {
      activeHostIds.add(edge.source_id);
    }
  }

  // Each relation links a kept source to a kept target.
  const kept: Record<TopologyEdge["relation"], [Set<number>, Set<number>]> = {
    member_of: [activeHostIds, activeInventoryIds],
    used_by_play: [activeInventoryIds, activePlayIds],
    executed_as: [activePlayIds, activeRunIds],
    step_of: [activePlayIds, activeWorkflowIds],
  };

  return {
    nodes: {
      hosts: topology.nodes.hosts.filter((host) =>
        activeHostIds.has(host.id),
      ),
      inventories: topology.nodes.inventories.filter((inventory) =>
        activeInventoryIds.has(inventory.id),
      ),
      plays: topology.nodes.plays.filter((play) =>
        activePlayIds.has(play.id),
      ),
      runs: topology.nodes.runs.filter((run) => activeRunIds.has(run.id)),
      workflows: topology.nodes.workflows.filter((workflow) =>
        activeWorkflowIds.has(workflow.id),
      ),
    },
    edges: topology.edges.filter((edge) => {
      const [sources, targets] = kept[edge.relation];
      return sources.has(edge.source_id) && targets.has(edge.target_id);
    }),
    truncated: topology.truncated,
  };
}

export function buildFlowGraph(
  topology: TopologyResponse,
  namespace: string,
  /** Reloads the topology: after a run is started or an approval decided. */
  onRunTriggered: () => void,
): { nodes: Node[]; edges: Edge[] } {
  const { nodes: topologyNodes, edges: topologyEdges } = topology;
  const playNetworkById = new Map(
    topologyNodes.plays.flatMap((play) =>
      play.connected_network
        ? [
            [
              play.id,
              {
                name: play.connected_network,
                type: play.connected_network_type ?? undefined,
              },
            ] as const,
          ]
        : [],
    ),
  );
  const activeRunNetworkById = new Map<
    number,
    { name: string; type?: ConnectedNetworkType }
  >();
  const activeVpnPlayIds = new Set<number>();
  const runsById = new Map(topologyNodes.runs.map((run) => [run.id, run]));
  const workflowsById = new Map(
    topologyNodes.workflows.map((workflow) => [workflow.id, workflow]),
  );

  for (const edge of topologyEdges) {
    if (edge.relation !== "executed_as") continue;
    const network = playNetworkById.get(edge.source_id);
    const run = runsById.get(edge.target_id);
    if (network && run && ACTIVE_STATUSES.has(run.status)) {
      activeRunNetworkById.set(edge.target_id, network);
      activeVpnPlayIds.add(edge.source_id);
    }
  }

  // A play run a workflow started sits between its play and the workflow
  // (play -> run -> workflow, the workflow at the far right). That play's own
  // line to the workflow would double the path, so it goes.
  const workflowIdByName = new Map(topologyNodes.workflows.map((workflow) => [workflow.name, workflow.id]));
  const runPlay = new Map(
    topologyEdges.flatMap((edge) => (edge.relation === "executed_as" ? [[edge.target_id, edge.source_id] as const] : [])),
  );
  const runToWorkflow = topologyNodes.runs.flatMap((run) => {
    const workflowId = run.workflow ? workflowIdByName.get(run.workflow) : undefined;
    return workflowId === undefined ? [] : [{ run, workflowId }];
  });
  const linkedThroughRun = new Set(
    runToWorkflow.flatMap(({ run, workflowId }) =>
      runPlay.has(run.id) ? [`${runPlay.get(run.id)}-${workflowId}`] : [],
    ),
  );

  const nodes: Node[] = [
    ...topologyNodes.hosts.map((host) => ({
      id: `host-${host.id}`,
      type: "host",
      position: { x: 0, y: 0 },
      dragHandle: ".flow-node-drag-handle",
      data: { ...host, namespace, interactive: true },
    })),
    ...topologyNodes.inventories.map((inventory) => ({
      id: `inventory-${inventory.id}`,
      type: "inventory",
      position: { x: 0, y: 0 },
      dragHandle: ".flow-node-drag-handle",
      data: { ...inventory, namespace, interactive: true },
    })),
    ...topologyNodes.plays.map((play) => ({
      id: `play-${play.id}`,
      type: "play",
      position: { x: 0, y: 0 },
      dragHandle: ".flow-node-drag-handle",
      data: {
        ...play,
        namespace,
        interactive: true,
        connectedNetwork: activeVpnPlayIds.has(play.id)
          ? playNetworkById.get(play.id)?.name
          : undefined,
        connectedNetworkType: activeVpnPlayIds.has(play.id)
          ? playNetworkById.get(play.id)?.type
          : undefined,
        onRunTriggered,
      },
    })),
    ...topologyNodes.runs.map((run) => ({
      id: `run-${run.id}`,
      type: "run",
      position: { x: 0, y: 0 },
      dragHandle: ".flow-node-drag-handle",
      data: {
        ...run,
        namespace,
        connectedNetwork: activeRunNetworkById.get(run.id)?.name,
        connectedNetworkType: activeRunNetworkById.get(run.id)?.type,
      },
    })),
    ...topologyNodes.workflows.map((workflow) => ({
      id: `workflow-${workflow.id}`,
      type: "workflow",
      position: { x: 0, y: 0 },
      dragHandle: ".flow-node-drag-handle",
      data: {
        ...workflow,
        namespace,
        interactive: true,
        onDecided: onRunTriggered,
      },
    })),
  ];

  const shownEdges = topologyEdges.filter(
    (edge) => !(edge.relation === "step_of" && linkedThroughRun.has(`${edge.source_id}-${edge.target_id}`)),
  );
  const edges: Edge[] = shownEdges.map((edge) => {
    const source = `${edge.source_type}-${edge.source_id}`;
    const target = `${edge.target_type}-${edge.target_id}`;
    const isRunEdge = edge.relation === "executed_as";
    const run = isRunEdge ? runsById.get(edge.target_id) : undefined;
    const isActiveRun = Boolean(run && ACTIVE_STATUSES.has(run.status));
    const workflow =
      edge.relation === "step_of" ? workflowsById.get(edge.target_id) : undefined;
    const isActive = isActiveRun || Boolean(workflow && isActiveWorkflow(workflow));
    const network = isRunEdge
      ? activeRunNetworkById.get(edge.target_id)
      : undefined;

    return {
      id: `edge-${edge.relation}-${source}-${target}`,
      source,
      sourceHandle: "out",
      target,
      targetHandle: "in",
      // A step link (what a workflow is made of) is dashed and still, and moves
      // in the brand colour only while its workflow runs; other links always move.
      animated: workflow ? isActive : !network,
      style: workflow
        ? isActive
          ? { stroke: brandVar(500) }
          : { strokeDasharray: "4 4" }
        : isActive
          ? { stroke: brandVar(500) }
          : {},
      data: network ? { vpn: true } : undefined,
      ...(network ? vpnEdgeProps(network.name) : {}),
    };
  });

  // Each such run on to its workflow: the brand colour while it runs.
  for (const { run, workflowId } of runToWorkflow) {
    const active = ACTIVE_STATUSES.has(run.status);
    edges.push({
      id: `edge-part_of-run-${run.id}-workflow-${workflowId}`,
      source: `run-${run.id}`,
      sourceHandle: "out",
      target: `workflow-${workflowId}`,
      targetHandle: "in",
      animated: true,
      style: active ? { stroke: brandVar(500) } : {},
    });
  }

  applyDagreLayout(nodes, edges);
  return { nodes, edges };
}

function valuesEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true;
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length &&
      left.every((value, index) => valuesEqual(value, right[index]))
    );
  }
  if (
    left &&
    right &&
    typeof left === "object" &&
    typeof right === "object"
  ) {
    const leftRecord = left as Record<string, unknown>;
    const rightRecord = right as Record<string, unknown>;
    const keys = Object.keys(leftRecord);
    return (
      keys.length === Object.keys(rightRecord).length &&
      keys.every((key) => valuesEqual(leftRecord[key], rightRecord[key]))
    );
  }
  return false;
}

const samePosition = (a: Node["position"], b: Node["position"]) => a.x === b.x && a.y === b.y;

/**
 * Merges a fresh graph into the cards on screen. Positions follow the layout
 * (so a run opening its column moves the workflow right, live), except cards
 * the user dragged (`moved`): those stay put, and the others are pushed clear.
 */
export function reconcileNodes(
  current: Node[],
  incoming: Node[],
  moved: ReadonlySet<string> = new Set(),
): Node[] {
  const currentById = new Map(current.map((node) => [node.id, node]));
  const isPinned = (node: Node) => moved.has(node.id) && currentById.has(node.id);
  const pinned = incoming.flatMap((node) => (isPinned(node) ? [currentById.get(node.id)!] : []));
  const placed = new Map(
    placeNewNodes(pinned, incoming.filter((node) => !isPinned(node))).map((node) => [node.id, node]),
  );

  return incoming.map((next) => {
    const previous = currentById.get(next.id);
    const position = previous && isPinned(next) ? previous.position : (placed.get(next.id) ?? next).position;
    if (!previous) return { ...next, position };
    if (previous.type === next.type && valuesEqual(previous.data, next.data) && samePosition(previous.position, position)) {
      return previous;
    }
    return { ...previous, ...next, position };
  });
}

export function reconcileEdges(current: Edge[], incoming: Edge[]): Edge[] {
  const currentById = new Map(current.map((edge) => [edge.id, edge]));
  return incoming.map((next) => {
    const previous = currentById.get(next.id);
    if (
      previous &&
      previous.source === next.source &&
      previous.target === next.target &&
      previous.animated === next.animated &&
      valuesEqual(previous.style, next.style) &&
      valuesEqual(previous.data, next.data)
    ) {
      return previous;
    }
    return previous ? { ...previous, ...next } : next;
  });
}
