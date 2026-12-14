"use client";

import { HiOutlinePencil, HiOutlineTrash } from "react-icons/hi";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { ROUTES } from "@/config/constants";
import ConfirmRemove from "@/components/ui/modals/Delete";
import type { NodeAction } from "@/components/features/canvas/flow/ViewNodeShell";

// Re-export the shared shell as the default + all its types
export { default } from "@/components/features/canvas/flow/ViewNodeShell";
export type { AccentColor, NodeAction, HandleConfig, ViewNodeShellProps } from "@/components/features/canvas/flow/ViewNodeShell";

/* ── Overview-specific action factories ── */

export type EntityType = "hosts" | "inventories" | "plays" | "runs";

/** Standard Edit + Delete actions reused by Host, Inventory, Play nodes. */
export function makeEditDeleteActions(
  router: AppRouterInstance,
  namespace: string,
  entityType: EntityType,
  name: string,
): NodeAction[] {
  return [
    {
      label: "Edit",
      icon: <HiOutlinePencil size={14} />,
      color: "gray",
      onClick: (e) => { e.stopPropagation(); router.push(ROUTES.entityUpdate(namespace, entityType, name)); },
    },
    {
      label: "Delete",
      icon: <HiOutlineTrash size={14} />,
      color: "red",
      onClick: (e) => { e.stopPropagation(); ConfirmRemove(name, namespace, entityType); },
    },
  ];
}
