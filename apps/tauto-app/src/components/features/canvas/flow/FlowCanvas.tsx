"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useId, useMemo, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Panel,
  type FitViewOptions,
  type ReactFlowInstance,
  type Edge,
  type IsValidConnection,
  type Node,
  type EdgeTypes,
  type NodeTypes,
  type OnEdgesDelete,
  type OnNodesDelete,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
} from "@xyflow/react";

import { useTheme } from "@/contexts/ThemeContext";

const OVERLAY_PANEL_STYLE: React.CSSProperties = {
  top: 0, left: 0, right: 0, bottom: 0,
  width: '100%', height: '100%',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  pointerEvents: 'none',
};

type Props<TNodeData extends Record<string, unknown> = Record<string, unknown>> = {
  nodes: Array<Node<TNodeData>>;
  edges: Edge[];
  nodeTypes: NodeTypes;
  edgeTypes?: EdgeTypes;
  onNodesChange: OnNodesChange<Node<TNodeData>>;
  onEdgesChange: OnEdgesChange;
  onConnect?: OnConnect;
  isValidConnection?: IsValidConnection<Edge>;
  /** Look only: no dragging, linking or selecting (e.g. a run's graph). */
  readOnly?: boolean;
  onNodesDelete?: OnNodesDelete<Node<TNodeData>>;
  onEdgesDelete?: OnEdgesDelete;
  /** Keys that delete what is selected; React Flow's default (Backspace) when unset. */
  deleteKeyCode?: string | string[] | null;
  /** How close (px) to a dot a dragged link snaps onto it; React Flow's default when unset. */
  connectionRadius?: number;
  toolbar?: ReactNode;
  /** Content rendered as a centered overlay panel inside the canvas grid */
  overlay?: ReactNode;
  /** Small key/legend rendered top-right, e.g. explaining a visual convention like the VPN tunnel edge */
  legend?: ReactNode;
  fitViewOptions?: FitViewOptions<Node<TNodeData>>;
  /** Changes when the graph's shape does (e.g. its column count): the view fits again. */
  refitKey?: string | number;
  height?: string;
  /**
   * Show the bottom-right MiniMap. Defaults to true — the in-app canvases are
   * large and benefit from it. Set false for small embeds, where the fixed
   * 200x150 panel sits on top of bottom-right nodes and hides them.
   */
  showMiniMap?: boolean;
  /** Accessible name of the canvas: what the graph shows. */
  ariaLabel?: string;
  /** Text alternative for screen readers (e.g. the graph as a list), read with the canvas. */
  description?: ReactNode;
};

export default function FlowCanvas<TNodeData extends Record<string, unknown> = Record<string, unknown>>({
  nodes,
  edges,
  nodeTypes,
  edgeTypes,
  onNodesChange,
  onEdgesChange,
  onConnect,
  isValidConnection,
  readOnly = false,
  onNodesDelete,
  onEdgesDelete,
  deleteKeyCode,
  connectionRadius,
  toolbar,
  overlay,
  legend,
  fitViewOptions,
  refitKey,
  height,
  showMiniMap = true,
  ariaLabel = "Graph",
  description,
}: Props<TNodeData>) {
  const { isDark } = useTheme();
  const descriptionId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<ReactFlowInstance<Node<TNodeData>, Edge> | null>(null);
  const fitCountRef = useRef(0);

  const opts = useMemo<FitViewOptions<Node<TNodeData>>>(
    () => ({
      padding: 0.2,
      maxZoom: 1.2,
      ...(fitViewOptions ?? {}),
    }),
    [fitViewOptions]
  );

  const tryFit = useCallback(() => {
    const instance = instanceRef.current;
    const container = containerRef.current;
    if (!instance || !container) return;
    if (nodes.length === 0) return;
    if (fitCountRef.current >= 3) return;

    const rect = container.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    fitCountRef.current += 1;
    // Keep fitted nodes clear of the overlays: toolbar (top), zoom controls
    // (left) and, on a canvas wide enough to spare it, the 200px MiniMap.
    const padding = fitViewOptions?.padding ?? {
      top: '56px',
      left: '56px',
      bottom: '24px',
      right: showMiniMap && rect.width >= 700 ? '224px' : '24px',
    };
    requestAnimationFrame(() => {
      instance.fitView({ ...opts, padding });
    });
  }, [nodes.length, opts, fitViewOptions?.padding, showMiniMap]);

  // When the graph's shape changes (a column opens or closes), fit it again,
  // smoothly: cards that moved right must not slide out of view.
  const shapeSeen = useRef(refitKey);
  // Read at fit time: callers often pass fresh option objects each render,
  // which must not cancel a pending fit.
  const fitOpts = useRef(opts);
  useEffect(() => {
    fitOpts.current = { ...opts, padding: fitViewOptions?.padding ?? opts.padding };
  });
  useEffect(() => {
    if (refitKey === undefined || shapeSeen.current === refitKey) return;
    shapeSeen.current = refitKey;
    const instance = instanceRef.current;
    if (!instance) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // After moving cards settle (the overview glides them for 250 ms): fit
    // where they end up, not where they start.
    const timer = setTimeout(() => {
      void instance.fitView({ ...fitOpts.current, duration: reduce ? 0 : 300 });
    }, reduce ? 0 : 300);
    return () => clearTimeout(timer);
  }, [refitKey]);

  const handleInit = useCallback(
    (instance: ReactFlowInstance<Node<TNodeData>, Edge>) => {
      instanceRef.current = instance;
      fitCountRef.current = 0;

      // Try immediately + a couple delayed retries (modals/layout settle).
      tryFit();
      setTimeout(tryFit, 200);
      setTimeout(tryFit, 700);
    },
    [tryFit]
  );

  // If nodes appear after init (async data), attempt to fit once sized.
  useEffect(() => {
    tryFit();
  }, [tryFit]);

  // In modals, size often becomes non-zero after open; observe and fit.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      tryFit();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [tryFit]);

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      aria-describedby={description ? descriptionId : undefined}
      className="w-full rounded-xl border border-line overflow-hidden shadow-sm"
      style={{ height: height ?? undefined }}
    >
      {description ? (
        <div id={descriptionId} className="sr-only">
          {description}
        </div>
      ) : null}
      <div
        ref={containerRef}
        className="w-full bg-surface"
        style={{ height: height ? '100%' : 'clamp(280px, calc(100dvh - 430px), 700px)' }}
      >
        <ReactFlow<Node<TNodeData>, Edge>
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          isValidConnection={isValidConnection}
          onNodesDelete={onNodesDelete}
          onEdgesDelete={onEdgesDelete}
          {...(deleteKeyCode !== undefined ? { deleteKeyCode } : {})}
          {...(connectionRadius !== undefined ? { connectionRadius } : {})}
          {...(readOnly
            ? { nodesDraggable: false, nodesConnectable: false, elementsSelectable: false, deleteKeyCode: null }
            : {})}
          snapToGrid
          snapGrid={[20, 20]}
          colorMode={isDark ? "dark" : "light"}
          proOptions={{ hideAttribution: true }}
          fitView
          onInit={handleInit}
        >
          {toolbar ? <Panel position="top-left">{toolbar}</Panel> : null}
          {overlay ? (
            <Panel
              position="top-left"
              style={OVERLAY_PANEL_STYLE}
            >
              <div style={{ pointerEvents: 'auto' }}>{overlay}</div>
            </Panel>
          ) : null}
          {legend ? <Panel position="top-right">{legend}</Panel> : null}
          <Background />
          <Controls showInteractive={!readOnly} />
          {showMiniMap && <MiniMap />}
        </ReactFlow>
      </div>
    </div>
  );
}
