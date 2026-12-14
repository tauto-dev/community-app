"use client";

import { useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import {

  applyNodeChanges,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
  type EdgeTypes,
  type NodeTypes,
} from "@xyflow/react";
import FlowCanvas from "@/components/features/canvas/flow/FlowCanvas";
import type { WorkflowEdgeInput, WorkflowNode } from "@/types";
import WorkflowEdge from "./WorkflowEdge";
import WorkflowStepNode, { type StepNodeData, type StepRun } from "./WorkflowStepNode";
import { canLink, edgeId, startKeys } from "./workflowChecks";
import { CONDITION_STYLE, withLayout } from "./workflowLayout";

const NODE_TYPES: NodeTypes = { step: WorkflowStepNode };
const EDGE_TYPES: EdgeTypes = { workflow: WorkflowEdge };

export type Selection = { node: string } | { edge: string };

/** What the canvas tells the editor; absent, the graph is read-only. */
export interface GraphEditing {
  selected: Selection | null;
  onSelect: Dispatch<SetStateAction<Selection | null>>;
  onMove: (key: string, x: number, y: number) => void;
  onConnect: (source: string, target: string) => void;
  onRemoveNodes: (keys: string[]) => void;
  onRemoveEdges: (ids: string[]) => void;
  /** Steps the checks found a problem with (red border). */
  problemNodes?: Set<string>;
}

/** Names the line colours on the canvas: only the conditions its links use. */
/** The built nodes, each with what React Flow measured; a node being dragged keeps where the drag has it (saved when it ends). */
function withFlowState(built: Node<StepNodeData>[], flow: Node<StepNodeData>[]): Node<StepNodeData>[] {
  const byId = new Map(flow.map((n) => [n.id, n]));
  return built.map((n) => {
    const was = byId.get(n.id);
    return was?.dragging
      ? { ...n, measured: was.measured, position: was.position, dragging: true }
      : { ...n, measured: was?.measured };
  });
}

function ConditionLegend({ edges }: { edges: WorkflowEdgeInput[] }) {
  const used = new Set<string>(edges.map((e) => e.condition ?? "success"));
  if (used.size === 0) return null;
  return (
    <div className="flex items-center gap-3 rounded-full border border-line bg-surface/90 backdrop-blur px-2.5 py-1 text-[11px] text-content-secondary shadow-sm">
      {Object.entries(CONDITION_STYLE).filter(([key]) => used.has(key)).map(([key, { color, label }]) => (
        <span key={key} className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block w-5 h-0" style={{ borderTop: `2px dashed ${color}` }} />
          {label}
        </span>
      ))}
    </div>
  );
}

/**
 * A workflow on the overview's canvas: play and approval steps, links drawn
 * as the overview's animated line, coloured by condition. With `editing`,
 * steps are dragged by their header, linked dot to dot (or click one dot, then
 * the other), and removed with Delete or Backspace. Without, a read-only view
 * of a run with each step's `statuses`.
 */
export default function WorkflowGraph({
  nodes,
  edges,
  statuses,
  height = "420px",
  editing,
  toolbar,
  overlay,
  stepRuns,
}: {
  nodes: WorkflowNode[];
  edges: WorkflowEdgeInput[];
  statuses?: Record<string, string>;
  height?: string;
  editing?: GraphEditing;
  toolbar?: ReactNode;
  overlay?: ReactNode;
  /** In a run: each step's play run, linked from its card. */
  stepRuns?: Record<string, StepRun>;
}) {
  const selected = editing?.selected ?? null;
  const selectedNode = selected && "node" in selected ? selected.node : null;
  const selectedEdge = selected && "edge" in selected ? selected.edge : null;
  const problemNodes = editing?.problemNodes;
  const isEditor = Boolean(editing);
  // The card's delete icon calls the latest editor (the cards aren't rebuilt for each render).
  const editingRef = useRef(editing);
  useEffect(() => {
    editingRef.current = editing;
  });

  const built = useMemo(() => {
    const starts = startKeys(nodes, edges);
    const flowNodes: Node<StepNodeData>[] = withLayout(nodes, edges).map((n) => ({
      id: n.key,
      type: "step",
      position: { x: n.x ?? 0, y: n.y ?? 0 },
      selected: n.key === selectedNode,
      ariaLabel: `${n.kind === "approval" ? "Approval" : "Play"} step ${n.key}`,
      data: {
        step: n,
        isStart: starts.has(n.key),
        hasProblem: Boolean(problemNodes?.has(n.key)),
        status: statuses?.[n.key],
        run: stepRuns?.[n.key],
        connectable: isEditor,
        onRemove: isEditor ? () => editingRef.current?.onRemoveNodes([n.key]) : undefined,
      },
    }));
    const flowEdges: Edge[] = edges.map((e) => {
      const { color } = CONDITION_STYLE[e.condition ?? "success"] ?? CONDITION_STYLE.success!;
      const id = edgeId(e);
      return {
        id,
        type: "workflow",
        source: e.source,
        target: e.target,
        data: isEditor
          ? {
              onEdit: () => editingRef.current?.onSelect({ edge: id }),
              onRemove: () => editingRef.current?.onRemoveEdges([id]),
            }
          : undefined,
        sourceHandle: "out",
        targetHandle: "in",
        animated: true,
        selected: id === selectedEdge,
        style: { stroke: color, strokeWidth: id === selectedEdge ? 3 : 2 },
      };
    });
    return { flowNodes, flowEdges };
  }, [nodes, edges, statuses, selectedNode, selectedEdge, problemNodes, isEditor, stepRuns]);

  // React Flow keeps what it measures and drags on its nodes: hold its copy here
  // and lay it over the nodes built from the props (keeping each node's measure).
  const [flowState, setFlowState] = useState<Node<StepNodeData>[]>([]);
  const flowNodes = useMemo(() => withFlowState(built.flowNodes, flowState), [built, flowState]);
  const flowEdges = built.flowEdges;

  // Selection flows one way: a click or a key here tells the editor, and the
  // editor's `selected` marks the element. (onSelectionChange would echo back
  // the previous selection while the nodes catch up, and loop.)
  const pickFrom = (changes: (NodeChange | EdgeChange)[], kind: "node" | "edge") => {
    const picked = changes.find((c) => c.type === "select" && c.selected);
    if (picked && "id" in picked) {
      editing?.onSelect(kind === "node" ? { node: picked.id } : { edge: picked.id });
      return;
    }
    // Clear only if the deselected element is still the selection: a click on a
    // step deselects the link after selecting the step, and must not undo it.
    const dropped = new Set(changes.flatMap((c) => (c.type === "select" && !c.selected ? [c.id] : [])));
    if (dropped.size)
      editing?.onSelect((cur) =>
        cur && (kind === "node" ? "node" in cur && dropped.has(cur.node) : "edge" in cur && dropped.has(cur.edge))
          ? null
          : cur
      );
  };

  const onNodesChange = (changes: NodeChange<Node<StepNodeData>>[]) => {
    setFlowState((current) => applyNodeChanges(changes, withFlowState(built.flowNodes, current)));
    for (const change of changes) {
      // Saved once the drag ends, not on every frame of it.
      if (change.type === "position" && change.position && change.dragging === false) {
        editing?.onMove(change.id, Math.round(change.position.x), Math.round(change.position.y));
      }
    }
    pickFrom(changes, "node");
  };

  const onEdgesChange = (changes: EdgeChange[]) => {
    // Edges are rebuilt from the props: a selection or a removal reaches them through the editor.
    pickFrom(changes, "edge");
  };

  return (
    <FlowCanvas<StepNodeData>
      nodes={flowNodes}
      edges={flowEdges}
      nodeTypes={NODE_TYPES}
      edgeTypes={EDGE_TYPES}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={editing ? (c) => editing.onConnect(c.source, c.target) : undefined}
      isValidConnection={(c) => canLink(edges, c.source, c.target)}
      onNodesDelete={editing ? (deleted) => editing.onRemoveNodes(deleted.map((n) => n.id)) : undefined}
      onEdgesDelete={editing ? (deleted) => editing.onRemoveEdges(deleted.map((e) => e.id)) : undefined}
      deleteKeyCode={["Backspace", "Delete"]}
      connectionRadius={32}
      readOnly={!editing}
      height={height}
      showMiniMap={false}
      fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
      toolbar={toolbar}
      overlay={overlay}
      // The line's colour says when it runs; the legend reads it (no text on the lines).
      legend={edges.length > 0 ? <ConditionLegend edges={edges} /> : null}
      ariaLabel={editing ? "Workflow editor canvas" : "Workflow graph"}
      description={
        <ul>
          {nodes.map((n) => (
            <li key={n.key}>
              {n.kind === "approval" ? "Approval" : "Play"} step {n.key}
              {statuses?.[n.key] ? `, ${statuses[n.key]}` : ""}
            </li>
          ))}
          {edges.map((e) => (
            <li key={edgeId(e)}>
              {e.source} then {e.target}, {CONDITION_STYLE[e.condition ?? "success"]?.label}
            </li>
          ))}
        </ul>
      }
    />
  );
}
