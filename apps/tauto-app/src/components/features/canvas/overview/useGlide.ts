"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Node } from "@xyflow/react";

const GLIDE_MS = 250;

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Moves cards from where they are to where they should be over a quarter
 * second (ease-out), frame by frame so their lines follow. Jumps straight
 * there with reduced motion, or while a card is being dragged.
 */
export function useGlide(setNodes: (nodes: Node[]) => void) {
  const frame = useRef<number | null>(null);
  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  return useCallback(
    (from: Node[], to: Node[]) => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
      const start = new Map(from.map((node) => [node.id, node.position]));
      const moves = to.some((node) => {
        const at = start.get(node.id);
        return at && (at.x !== node.position.x || at.y !== node.position.y);
      });
      if (!moves || reducedMotion() || from.some((node) => node.dragging)) {
        setNodes(to);
        return;
      }
      const began = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - began) / GLIDE_MS);
        const eased = 1 - (1 - t) ** 3;
        setNodes(
          to.map((node) => {
            const at = start.get(node.id);
            if (!at || t === 1) return node;
            return {
              ...node,
              position: { x: at.x + (node.position.x - at.x) * eased, y: at.y + (node.position.y - at.y) * eased },
            };
          }),
        );
        frame.current = t < 1 ? requestAnimationFrame(tick) : null;
      };
      frame.current = requestAnimationFrame(tick);
    },
    [setNodes],
  );
}
