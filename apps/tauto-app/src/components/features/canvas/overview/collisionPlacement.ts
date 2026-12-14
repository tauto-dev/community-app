import {
  OVERVIEW_NODE_GAP,
  OVERVIEW_NODE_HEIGHT,
  OVERVIEW_NODE_WIDTH,
} from "./layout";

type PositionedNode = {
  position: { x: number; y: number };
  width?: number;
  height?: number;
  measured?: { width?: number; height?: number };
};

type NodeRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

function nodeRect(node: PositionedNode): NodeRect {
  return {
    ...node.position,
    width: node.measured?.width ?? node.width ?? OVERVIEW_NODE_WIDTH,
    height: node.measured?.height ?? node.height ?? OVERVIEW_NODE_HEIGHT,
  };
}

function intersectsWithGap(
  candidate: NodeRect,
  occupied: NodeRect,
  gap: number,
): boolean {
  return (
    candidate.x < occupied.x + occupied.width + gap &&
    candidate.x + candidate.width + gap > occupied.x &&
    candidate.y < occupied.y + occupied.height + gap &&
    candidate.y + candidate.height + gap > occupied.y
  );
}

export function placeNewNodes<T extends PositionedNode>(
  retained: readonly T[],
  additions: readonly T[],
  gap = OVERVIEW_NODE_GAP,
): T[] {
  const occupied = retained.map(nodeRect);

  return additions.map((node) => {
    const preferred = nodeRect(node);
    let y = preferred.y;

    while (true) {
      const candidate = { ...preferred, y };
      const blockers = occupied.filter((rect) =>
        intersectsWithGap(candidate, rect, gap),
      );
      if (blockers.length === 0) {
        occupied.push(candidate);
        if (y === node.position.y) return node;
        return { ...node, position: { ...node.position, y } };
      }
      y = Math.max(
        ...blockers.map((rect) => rect.y + rect.height + gap),
      );
    }
  });
}
