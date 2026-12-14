/**
 * Dagre auto-layout helper for the workspace overview canvas.
 * Arranges nodes left-to-right: Host → Inventory → Play → Run → Workflow
 * Enforces strict column alignment by type after dagre computes y-positions.
 */

import dagre from "@dagrejs/dagre";
import type { Edge, Node } from "@xyflow/react";

export const OVERVIEW_NODE_WIDTH = 240;
export const OVERVIEW_NODE_HEIGHT = 100;
export const OVERVIEW_NODE_GAP = 40;

/** Fixed column x-positions for each node type. */
const TYPE_COLUMN: Record<string, number> = {
  host: 0,
  inventory: 1,
  play: 2,
  run: 3,
  workflow: 4,
};

/** From this column on (runs, workflows), cards line up with what feeds them. */
const ALIGNED_FROM = TYPE_COLUMN.run!;

export interface LayoutOptions {
  direction?: "LR" | "TB";
  nodeWidth?: number;
  nodeHeight?: number;
  columnGap?: number;
  nodeSep?: number;
}

/**
 * Apply layout to nodes and edges.
 * Uses dagre for y-ordering within each column, then snaps x-positions
 * to fixed columns based on node type so resources stay aligned.
 */
export function applyDagreLayout(
  nodes: Node[],
  edges: Edge[],
  options: LayoutOptions = {},
): Node[] {
  const {
    nodeWidth = OVERVIEW_NODE_WIDTH,
    nodeHeight = OVERVIEW_NODE_HEIGHT,
    columnGap = 140,
    nodeSep = OVERVIEW_NODE_GAP,
  } = options;

  if (nodes.length === 0) return nodes;

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: "LR",
    ranksep: columnGap,
    nodesep: nodeSep,
    marginx: 40,
    marginy: 40,
  });

  for (const node of nodes) {
    g.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  }

  for (const edge of edges) {
    g.setEdge(edge.source, edge.target);
  }

  dagre.layout(g);

  // Group nodes by type column for y-ordering within each column
  const columnNodes: Record<number, Node[]> = {};
  for (const node of nodes) {
    const col = TYPE_COLUMN[node.type ?? ""] ?? 2;
    (columnNodes[col] ??= []).push(node);
  }

  // Sort each column's nodes by their dagre-assigned y-position
  for (const col of Object.keys(columnNodes)) {
    columnNodes[Number(col)]?.sort((a, b) => {
      const posA = g.node(a.id);
      const posB = g.node(b.id);
      return (posA?.y ?? 0) - (posB?.y ?? 0);
    });
  }

  // Assign x per column, stack y within each column. Empty columns take no
  // room: with no active runs, workflows sit right after their plays.
  // Runs and workflows line up with what feeds them (a run beside its play),
  // pushed down only to clear the card above: their lines then cross no card.
  const usedColumns = Object.keys(columnNodes).map(Number).sort((a, b) => a - b);
  const sourcesOf = new Map<string, string[]>();
  for (const edge of edges) sourcesOf.set(edge.target, [...(sourcesOf.get(edge.target) ?? []), edge.source]);
  const yOf = new Map<string, number>();
  const step = nodeHeight + nodeSep;
  usedColumns.forEach((colType, col) => {
    const x = col * (nodeWidth + columnGap);
    let next = 0;
    (columnNodes[colType] ?? []).forEach((node, i) => {
      const fed = (sourcesOf.get(node.id) ?? []).flatMap((id) => (yOf.has(id) ? [yOf.get(id)!] : []));
      const wanted = colType >= ALIGNED_FROM && fed.length ? fed.reduce((a, b) => a + b, 0) / fed.length : i * step;
      const y = Math.max(wanted, next);
      node.position = { x, y };
      yOf.set(node.id, y);
      next = y + step;
    });
  });

  return nodes;
}
