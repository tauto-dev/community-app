"use client";

import { HiOutlineShieldCheck } from "react-icons/hi";
import { VpnProviderLogo } from "@/components/ui/logos/VpnProviderLogo";
import type { VpnProvider } from "@/components/ui/logos/vpnProviders";

/**
 * Shared visual language for "this connection is routed through a VPN
 * (Connected Network)": an animated dashed blue line between the two real
 * resources (Inventory -> Play) plus a small "anchor chip" straddling each
 * card's border at the connection point, naming the actual network.
 */

/**
 * Small badge that straddles a card's border at the handle's connection
 * point — a "tab" poking out of the card edge, marking the card as routed
 * through a Connected Network (VPN). Hover/focus reveals the actual network
 * name via the native tooltip. Render inside a `relative` positioned
 * ancestor (see `ViewNodeShell`'s `edgeChip` prop).
 */
export function VpnAnchorChip({
  networkName,
  side,
  provider,
}: {
  networkName: string;
  side: "left" | "right";
  /** VPN provider type, used to show the real brand logo instead of the generic shield. */
  provider?: VpnProvider;
}) {
  return (
    <div
      className={
        "absolute top-1/2 -translate-y-1/2 z-10 flex items-center justify-center " +
        "rounded-full border border-blue-300 dark:border-blue-700 " +
        "bg-blue-50 dark:bg-blue-950/80 p-1 " +
        "text-blue-700 dark:text-blue-300 shadow-sm " +
        // Poke out from the card border, only overlapping the 1px border
        // itself (not the card's inner content) so it never covers the
        // name/description text.
        (side === "right" ? "left-full -ml-px" : "right-full -mr-px")
      }
      title={`Routed through VPN: ${networkName}`}
    >
      {provider ? (
        <VpnProviderLogo provider={provider} size={11} />
      ) : (
        <HiOutlineShieldCheck size={11} className="shrink-0" />
      )}
    </div>
  );
}

/** Small persistent canvas legend explaining the VPN tunnel visual language. Render once, only when at least one VPN edge is present. */
export function VpnLegend() {
  return (
    <div
      className={
        "flex items-center gap-1.5 rounded-full border border-blue-200 dark:border-blue-800 " +
        // bg-surface is theme-aware, so it replaces both white and neutral-900.
        "bg-surface/90 backdrop-blur px-2.5 py-1 text-[11px] font-medium " +
        "text-blue-700 dark:text-blue-300 shadow-sm"
      }
    >
      <span
        className="inline-block h-0.5 w-4 rounded-full"
        style={{
          backgroundImage: "repeating-linear-gradient(90deg, currentColor 0 4px, transparent 4px 7px)",
          color: "var(--mantine-color-blue-4)",
        }}
      />
      <HiOutlineShieldCheck size={12} />
      <span>VPN tunnel</span>
    </div>
  );
}
