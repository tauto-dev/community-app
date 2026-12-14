"use client";

import { type ReactNode, type CSSProperties } from "react";
import { Handle } from "@xyflow/react";
import { useHoverIntent } from "./useHoverIntent";
import { NodeActionsToolbar, NodeHeader, SmartHandle } from "./NodeShellParts";
import { Text } from "@mantine/core";

/*
 * Tailwind safelist — these dynamic classes are built by makeAccent() at runtime
 * and must be present as literal strings so the JIT scanner generates them.
 *
 * !bg-brand-500 dark:!bg-brand-400 bg-brand-500/5 dark:bg-brand-500/10
 * bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300
 * border-brand-500 dark:border-brand-400 hover:border-brand-400 dark:hover:border-brand-500
 *
 * !bg-blue-500 dark:!bg-blue-400 bg-blue-500/5 dark:bg-blue-500/10
 * bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300
 * border-blue-500 dark:border-blue-400 hover:border-blue-400 dark:hover:border-blue-500
 *
 * !bg-green-500 dark:!bg-green-400 bg-green-500/5 dark:bg-green-500/10
 * bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300
 * border-green-500 dark:border-green-400 hover:border-green-400 dark:hover:border-green-500
 *
 * !bg-teal-500 dark:!bg-teal-400 bg-teal-500/5 dark:bg-teal-500/10
 * bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300
 * border-teal-500 dark:border-teal-400 hover:border-teal-400 dark:hover:border-teal-500
 *
 * !bg-amber-500 dark:!bg-amber-400 bg-amber-500/5 dark:bg-amber-500/10
 * bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300
 * border-amber-500 dark:border-amber-400 hover:border-amber-400 dark:hover:border-amber-500
 */

/* ── Colour config per accent ── */

export type AccentConfig = {
  headerBg: string;
  iconBg: string;
  iconText: string;
  borderSelected: string;
  borderHover: string;
  handle: string;
  glowShadow: string;
};

function makeAccent(color: string, overrides?: Partial<AccentConfig>): AccentConfig {
  return {
    headerBg: `bg-${color}-500/5 dark:bg-${color}-500/10`,
    iconBg: `bg-${color}-100 dark:bg-${color}-900/40`,
    iconText: `text-${color}-700 dark:text-${color}-300`,
    borderSelected: `border-${color}-500 dark:border-${color}-400`,
    borderHover: `hover:border-${color}-400 dark:hover:border-${color}-500`,
    handle: `!bg-${color}-500 dark:!bg-${color}-400`,
    glowShadow: "",
    ...overrides,
  };
}

const ACCENT_CLASSES = {
  // "violet" accent maps to the brand scale — Tailwind's stock violet is a
  // different hue and its classes are not in the safelist above.
  violet: makeAccent("brand"),
  blue: makeAccent("blue"),
  green: makeAccent("green"),
  teal: makeAccent("teal"),
  amber: makeAccent("amber", {
    glowShadow: "shadow-[0_0_0_1px_rgba(245,158,11,0.3),0_0_12px_rgba(245,158,11,0.12)]",
  }),
  gray: makeAccent("gray", {
    iconBg: "bg-surface-2",
    iconText: "text-content-secondary",
    borderHover: "hover:border-line-strong",
    handle: "!bg-content-muted",
  }),
} as const;

export type AccentColor = keyof typeof ACCENT_CLASSES;

/* ── Action definition ── */

export interface NodeAction {
  label: string;
  icon: ReactNode;
  color: string;
  onClick: (e: React.MouseEvent) => void;
}

/* ── Handle config ── */

export interface HandleConfig {
  id: string;
  style?: CSSProperties;
  /** Override handle dot color (Tailwind class, e.g. "!bg-teal-500") */
  handleClass?: string;
}

/* ── Props ── */

export interface ViewNodeShellProps {
  /** Node type label shown in header (e.g. "Host", "Play") */
  label: string;
  /** Icon rendered in the header badge */
  icon: ReactNode;
  /** Color accent for header, handles, borders */
  accent: AccentColor;
  /** Whether the node is selected in the flow */
  selected?: boolean;
  /** Whether this node is "active" — renders a glow ring */
  isActive?: boolean;
  /** Whether the node has a validation error — renders red border */
  isError?: boolean;
  /** Click handler for the whole card */
  onClick?: () => void;
  /** Extra content on the right side of the header (badges, indicators) */
  headerRight?: ReactNode;
  /** Actions revealed in the card header on hover */
  actions?: NodeAction[];
  /**
   * Handle configuration.
   * `true` renders a single default handle.
   * An array renders multiple handles with custom ids/positions.
   */
  handles?: {
    source?: boolean | HandleConfig[];
    target?: boolean | HandleConfig[];
  };
  /**
   * Editor mode: dots always show (not only once linked), with a larger grab
   * area, so a first link can be dragged out of a step.
   */
  connectable?: boolean;
  /** Entity name — rendered as a bold title line */
  name?: string;
  /** Optional description — rendered as a secondary muted line */
  description?: string;
  /** Content rendered between header and body (e.g. tab bar) */
  subHeader?: ReactNode;
  /** Extra body content below name/description */
  children?: ReactNode;
  /**
   * Optional chip rendered straddling the card's border (e.g. a VPN anchor
   * chip). Must be a fully self-positioned element (e.g. `VpnAnchorChip`) —
   * rendered outside the overflow-hidden card shell so it isn't clipped.
   */
  edgeChip?: ReactNode;
}

type Handles = ViewNodeShellProps["handles"];
type HandleEntry = { type: "source" | "target"; id: string; style?: CSSProperties; handleClass: string };

/** Every handle to draw: `true` is the default one ("out" or "in"), a list names each. */
function handleEntriesFor(handles: Handles = {}, defaultClass: string): HandleEntry[] {
  const entries = (type: "source" | "target", config: boolean | HandleConfig[] | undefined, fallbackId: string) => {
    if (!config) return [];
    if (config === true) return [{ type, id: fallbackId, handleClass: defaultClass }];
    return config.map((h) => ({ type, id: h.id, style: h.style, handleClass: h.handleClass ?? defaultClass }));
  };
  return [...entries("source", handles.source, "out"), ...entries("target", handles.target, "in")];
}

function activateOnKey(e: React.KeyboardEvent, onClick: () => void) {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  onClick();
}

function cardClass(
  colors: AccentConfig,
  { hovered, isActive, isError, selected }: { hovered: boolean; isActive: boolean; isError: boolean; selected: boolean },
) {
  const border = isError
    ? "border-red-400 dark:border-red-600 shadow-sm shadow-red-100/30 dark:shadow-red-900/20"
    : selected
      ? `${colors.borderSelected} shadow-md`
      : `border-line-strong shadow-sm ${isActive ? "shadow-md" : `hover:shadow-lg ${colors.borderHover}`}`;
  return (
    "rounded-lg bg-surface border min-w-[220px] max-w-[320px] " +
    "overflow-hidden relative cursor-pointer " +
    "transition-all duration-200 ease-out " +
    (hovered ? "-translate-y-0.5 " : "") +
    (isActive && colors.glowShadow ? colors.glowShadow + " " : "") +
    border
  );
}

/* ── Component ── */

export default function ViewNodeShell({
  label,
  icon,
  accent,
  selected = false,
  isActive = false,
  isError = false,
  onClick,
  headerRight,
  actions,
  handles = {},
  connectable = false,
  name,
  description,
  subHeader,
  children,
  edgeChip,
}: ViewNodeShellProps) {
  // Leaving waits a moment, so the pointer can reach the floating actions.
  const hover = useHoverIntent();
  const hovered = hover.open;
  const actionsShown = hovered || selected;
  const colors = ACCENT_CLASSES[accent];

  const hasActions = actions && actions.length > 0;

  const handleEntries = handleEntriesFor(handles, colors.handle);

  return (
    <div
      onMouseEnter={hover.enter}
      // A live reload can re-render the card under a still pointer (no new
      // enter): the next move over it opens its actions anyway.
      onMouseMove={hovered ? undefined : hover.enter}
      onMouseLeave={hover.leave}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => activateOnKey(e, onClick) : undefined}
      className="relative"
    >
      {hasActions && <NodeActionsToolbar actions={actions} shown={actionsShown} hover={hover} />}


      {/* ── Card shell ── */}
      <div
        className={cardClass(colors, { hovered, isActive, isError, selected })}
      >
        <NodeHeader colors={colors} icon={icon} label={label} headerRight={headerRight} />

        {/* Sub-header (e.g. tab bar) */}
        {subHeader}

        {/* Body */}
        <div className="nodrag px-3 py-2 flex flex-col gap-0.5">
          {name && (
            <Text size="sm" fw={600} className="text-content-primary truncate">
              {name}
            </Text>
          )}
          {description && (
            <Text size="xs" className="text-content-secondary truncate line-clamp-2">
              {description}
            </Text>
          )}
          {children}
        </div>

        {/* Handles — only visible when connected */}
        {handleEntries.map((entry) => (
          <SmartHandle
            key={`${entry.type}-${entry.id}`}
            type={entry.type}
            id={entry.id}
            style={entry.style}
            handleClass={entry.handleClass}
            alwaysVisible={connectable}
          />
        ))}
      </div>
      {edgeChip}
    </div>
  );
}
