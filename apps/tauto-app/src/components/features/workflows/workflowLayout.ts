import dagre from "@dagrejs/dagre";
import type { WorkflowEdgeInput, WorkflowNode } from "@/types";

const WIDTH = 240;

const HEIGHT = 96;

/** What each link condition looks like: the overview's line, coloured by when it runs. */
export const CONDITION_STYLE: Record<string, { color: string; label: string }> = {
  success: { color: "var(--color-status-success)", label: "on success" },
  failure: { color: "var(--color-status-error)", label: "on failure" },
  always: { color: "var(--color-status-unknown)", label: "always" },
};

/**
 * The nodes with a position each: their saved one, or (none saved yet, or
 * `force` for auto-arrange) left to right from the links, as the overview.
 */
export function withLayout(nodes: WorkflowNode[], edges: WorkflowEdgeInput[], force = false): WorkflowNode[] {
  if (!force && nodes.some((n) => n.x || n.y)) return nodes;
  const graph = new dagre.graphlib.Graph();
  graph.setGraph({ rankdir: "LR", nodesep: 40, ranksep: 90 });
  graph.setDefaultEdgeLabel(() => ({}));
  nodes.forEach((n) => graph.setNode(n.key, { width: WIDTH, height: HEIGHT }));
  edges.forEach((e) => graph.setEdge(e.source, e.target));
  dagre.layout(graph);
  return nodes.map((n) => {
    const p = graph.node(n.key);
    return p ? { ...n, x: Math.round(p.x - WIDTH / 2), y: Math.round(p.y - HEIGHT / 2) } : n;
  });
}
