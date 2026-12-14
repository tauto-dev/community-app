"use client";

import type { CSSProperties, ReactNode } from "react";
import { Handle, NodeToolbar, Position, useNodeConnections } from "@xyflow/react";
import { ActionIcon, Text, Tooltip } from "@mantine/core";
import type { useHoverIntent } from "./useHoverIntent";
import type { AccentConfig, NodeAction } from "./ViewNodeShell";

/* Actions: just above the card, centred. Always mounted so they can
    animate: they rise out of the card and fade in on hover (or while the
    card is selected), and sink back a little faster (inert while hidden). */
export function NodeActionsToolbar({
  actions,
  shown,
  hover,
}: {
  actions: NodeAction[];
  shown: boolean;
  hover: ReturnType<typeof useHoverIntent>;
}) {
  return (
    <NodeToolbar isVisible position={Position.Top} offset={4}>
      <div
        onMouseEnter={hover.enter}
        onMouseLeave={hover.leave}
        inert={!shown}
        // One pill, every button the same size and style: a filled one next
        // to bare ones made the row look off-center.
        className={
          "flex items-center gap-0.5 rounded-lg border border-line bg-surface p-0.5 shadow-sm " +
          "transition-[opacity,transform] ease-out motion-reduce:transition-none " +
          (shown
            ? "opacity-100 translate-y-0 scale-100 duration-200"
            : "pointer-events-none opacity-0 translate-y-3 scale-90 duration-150")
        }
      >
        {actions.map((action) => (
          <Tooltip key={action.label} label={action.label} position="top" withArrow>
            <ActionIcon
              size="md"
              variant="subtle"
              color={action.color}
              onClick={action.onClick}
              aria-label={action.label}
              className="nodrag"
            >
              {action.icon}
            </ActionIcon>
          </Tooltip>
        ))}
      </div>
    </NodeToolbar>
  );
}

/** The card's header: its icon and label, dragged to move the node, and what sits on its right. */
export function NodeHeader({
  colors,
  icon,
  label,
  headerRight,
}: {
  colors: AccentConfig;
  icon: ReactNode;
  label: string;
  headerRight?: ReactNode;
}) {
  return (
    <div
      className={
        "flow-node-drag-handle cursor-grab select-none px-3 py-2 " +
        `${colors.headerBg} ` +
        "border-b border-line"
      }
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={
              "flex items-center justify-center w-6 h-6 rounded-md " +
              `${colors.iconBg} ${colors.iconText}`
            }
          >
            {icon}
          </span>
          <Text fw={600} size="sm" className="text-content-primary">
            {label}
          </Text>
        </div>
        <div className="flex items-center gap-1.5">
          {headerRight}
        </div>
      </div>
    </div>
  );
}

/*
 * An editor dot: grows on hover, and while a link is dragged the dot under it
 * turns green (can link) or red (refused by isValidConnection). The ::before
 * ring widens the grab area to 28px (WCAG 2.5.8) without a bigger dot.
 */
const EDITOR_HANDLE =
  "!w-3.5 !h-3.5 !border-2 !border-white dark:!border-surface transition-[width,height] duration-100 " +
  "before:absolute before:-inset-2 before:rounded-full before:content-[''] " +
  "hover:!w-4 hover:!h-4 [&.connectingto]:!w-4 [&.connectingto]:!h-4 " +
  "[&.connectingto.valid]:!bg-green-500 [&.connectingto:not(.valid)]:!bg-red-500";

/* ── SmartHandle — only visible when connected, unless alwaysVisible ── */

export function SmartHandle({
  type,
  id,
  style,
  handleClass,
  alwaysVisible = false,
}: {
  type: "source" | "target";
  id: string;
  style?: CSSProperties;
  handleClass: string;
  alwaysVisible?: boolean;
}) {
  const connections = useNodeConnections({ handleType: type, handleId: id });
  const position = type === "source" ? Position.Right : Position.Left;

  return (
    <Handle
      type={type}
      position={position}
      id={id}
      style={style}
      className={
        alwaysVisible
          ? `${EDITOR_HANDLE} ${handleClass}`
          : connections.length > 0
            ? `!w-3 !h-3 ${handleClass} !border-2 !border-white dark:!border-surface`
            : "!w-0 !h-0 !bg-transparent !border-0 !min-w-0 !min-h-0"
      }
    />
  );
}
