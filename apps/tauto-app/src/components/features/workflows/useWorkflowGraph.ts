"use client";

import { useMemo, useState } from "react";
import type { PlayChoice } from "@/server/actions/workflow.actions";
import type { WorkflowEdgeInput, WorkflowNode } from "@/types";
import { type GraphEditing, type Selection } from "./WorkflowGraph";
import { withLayout } from "./workflowLayout";
import { canLink, edgeId, problems } from "./workflowChecks";

/** A free step key from *name*: the play's name (or "approval"), then name-2, name-3… */
const newKey = (nodes: WorkflowNode[], name: string) => {
  const base = name.replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 58) || "step";
  if (!nodes.some((n) => n.key === base)) return base;
  let i = 2;
  while (nodes.some((n) => n.key === `${base}-${i}`)) i += 1;
  return `${base}-${i}`;
};

/** The workflow being edited: its steps, its links, what is selected, and the checks. */
export function useWorkflowGraph(initialNodes: WorkflowNode[], initialEdges: WorkflowEdgeInput[], plays: PlayChoice[]) {
  const [edges, setEdges] = useState<WorkflowEdgeInput[]>(initialEdges);
  // Positions filled in once, so dragging one step of an old workflow leaves the rest in place.
  const [nodes, setNodes] = useState<WorkflowNode[]>(() => withLayout(initialNodes, initialEdges));
  const [selected, setSelected] = useState<Selection | null>(null);

  // Plays picked from a search, beyond those loaded with the page: their survey and locks.
  const [picked, setPicked] = useState<PlayChoice[]>([]);
  const knownPlays = useMemo(
    () => [...plays, ...picked.filter((p) => !plays.some((q) => q.name === p.name))],
    [plays, picked]
  );

  const found = useMemo(
    () => problems(nodes, edges, (name) => knownPlays.find((p) => p.name === name)?.survey),
    [nodes, edges, knownPlays]
  );
  const problemNodes = useMemo(() => new Set(found.flatMap((p) => (p.node ? [p.node] : []))), [found]);

  const selectedNode = selected && "node" in selected ? nodes.findIndex((n) => n.key === selected.node) : -1;
  const selectedEdge = selected && "edge" in selected ? edges.findIndex((e) => edgeId(e) === selected.edge) : -1;

  const updateNode = (index: number, patch: Partial<WorkflowNode>) =>
    setNodes((ns) => ns.map((n, i) => (i === index ? { ...n, ...patch } : n)));
  const updateEdge = (index: number, patch: Partial<WorkflowEdgeInput>) => {
    const was = edges[index];
    if (!was) return;
    const next = { ...was, ...patch };
    setEdges((es) => es.map((e, i) => (i === index ? next : e)));
    // A link whose ends change gets a new id: keep it selected.
    setSelected((s) => (s && "edge" in s && s.edge === edgeId(was) ? { edge: edgeId(next) } : s));
  };

  const removeNodes = (removedKeys: string[]) => {
    const removed = new Set(removedKeys);
    setNodes((ns) => ns.filter((n) => !removed.has(n.key)));
    setEdges((es) => es.filter((e) => !removed.has(e.source) && !removed.has(e.target)));
    setSelected(null);
  };
  const removeEdges = (edgeIds: string[]) => {
    const ids = new Set(edgeIds);
    setEdges((es) => es.filter((e) => !ids.has(edgeId(e))));
    setSelected((s) => (s && "edge" in s && ids.has(s.edge) ? null : s));
  };
  const renameNode = (index: number, key: string) => {
    const old = nodes[index]?.key;
    updateNode(index, { key });
    setSelected({ node: key });
    setEdges((es) =>
      es.map((e) => ({
        ...e,
        source: e.source === old ? key : e.source,
        target: e.target === old ? key : e.target,
      }))
    );
  };
  const remember = (play: PlayChoice) =>
    setPicked((ps) => (ps.some((p) => p.name === play.name) ? ps : [...ps, play]));
  const addNode = (kind: "play" | "approval", play?: PlayChoice) => {
    if (play) remember(play);
    const key = newKey(nodes, play?.name ?? kind);
    // Right of the rightmost step, as the graph reads left to right: never on top of one.
    const last = nodes.reduce<WorkflowNode | null>((r, n) => (!r || (n.x ?? 0) > (r.x ?? 0) ? n : r), null);
    const at = last ? { x: (last.x ?? 0) + 320, y: last.y ?? 0 } : { x: 0, y: 0 };
    setNodes((ns) => [...ns, { key, kind, ...(kind === "play" ? { play: play?.name ?? null } : {}), ...at }]);
    setSelected({ node: key });
  };
  const connect = (source: string, target: string) =>
    setEdges((es) => (canLink(es, source, target) ? [...es, { source, target, condition: "success" }] : es));
  const arrange = () => setNodes((ns) => withLayout(ns, edges, true));

  const editing: GraphEditing = {
    selected,
    onSelect: setSelected,
    onMove: (key, x, y) => setNodes((ns) => ns.map((n) => (n.key === key ? { ...n, x, y } : n))),
    onConnect: connect,
    onRemoveNodes: removeNodes,
    onRemoveEdges: removeEdges,
    problemNodes,
  };

  return {
    nodes,
    edges,
    setEdges,
    selected,
    setSelected,
    selectedNode,
    selectedEdge,
    problems: found,
    knownPlays,
    remember,
    updateNode,
    updateEdge,
    removeNodes,
    removeEdges,
    renameNode,
    addNode,
    arrange,
    editing,
  };
}
