"use client";

import { ActionIcon, Group, Paper, Tooltip } from "@mantine/core";
import { BaseEdge, EdgeLabelRenderer, getBezierPath, type Edge, type EdgeProps } from "@xyflow/react";
import { HiOutlinePencil, HiOutlineTrash } from "react-icons/hi";
import { useHoverIntent } from "@/components/features/canvas/flow/useHoverIntent";

export type WorkflowEdgeData = {
  /** Editor: the icons shown on hover (absent on a run's read-only graph). */
  onEdit?: () => void;
  onRemove?: () => void;
};

export type WorkflowFlowEdge = Edge<WorkflowEdgeData, "workflow">;

/**
 * A link: the overview's line (bezier; `animated` dashes come from React Flow),
 * and in the editor, edit and delete icons at its middle while hovered.
 */
export default function WorkflowEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
  data,
}: EdgeProps<WorkflowFlowEdge>) {
  const [path, labelX, labelY] = getBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });
  const hover = useHoverIntent();
  const editable = Boolean(data?.onEdit || data?.onRemove);

  return (
    <>
      {/* BaseEdge draws a wide invisible interaction path: hovering it (not the
          2px line) shows the icons, so the line needs no pixel hunting. */}
      <g onMouseEnter={editable ? hover.enter : undefined} onMouseLeave={editable ? hover.leave : undefined}>
        <BaseEdge id={id} path={path} style={style} markerEnd={markerEnd} interactionWidth={28} />
      </g>
      {editable && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan"
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: hover.open ? "all" : "none",
            }}
            onMouseEnter={hover.enter}
            onMouseLeave={hover.leave}
            inert={!hover.open}
          >
            {/* Pops out of the line: fades and grows in, shrinks out a little faster. */}
            <Paper
              withBorder
              shadow="sm"
              radius="md"
              p={2}
              className={
                "transition-[opacity,transform] ease-out motion-reduce:transition-none " +
                (hover.open ? "opacity-100 scale-100 duration-200" : "opacity-0 scale-75 duration-150")
              }
            >
              <Group gap={2} wrap="nowrap">
                <Tooltip label="Edit link" withArrow>
                  <ActionIcon size="sm" variant="subtle" color="gray" aria-label="Edit link" onClick={data?.onEdit}>
                    <HiOutlinePencil size={14} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Remove link" withArrow>
                  <ActionIcon size="sm" variant="subtle" color="red" aria-label="Remove link" onClick={data?.onRemove}>
                    <HiOutlineTrash size={14} />
                  </ActionIcon>
                </Tooltip>
              </Group>
            </Paper>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
