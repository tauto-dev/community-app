import type { CSSProperties } from "react";
import type { Edge } from "@xyflow/react";

const VPN_EDGE_STYLE: CSSProperties = {
  stroke: "var(--mantine-color-blue-5)",
  strokeWidth: 2,
  strokeDasharray: "6 4",
};

/**
 * Returns the Edge overrides that mark a connection as tunneling through the
 * given Connected Network: an animated dashed blue line (React Flow's
 * built-in moving-dashes effect) using the same smooth bezier curve as every
 * other resource-connection edge on the canvas. The network name itself is
 * shown via `VpnAnchorChip` on the two endpoint cards, not on the edge.
 */
export function vpnEdgeProps(_networkName: string): Partial<Edge> {
  return {
    animated: true,
    style: VPN_EDGE_STYLE,
  };
}
