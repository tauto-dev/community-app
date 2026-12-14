import type { Node } from "@xyflow/react";

export type HostCardNodeData = {
  mode: "select";
  hostId: string;
  hosts: string[];
  value: string;
  onChangeHost: (hostId: string, value: string) => void;
  onRemoveHost: (hostId: string) => void;
};

/** Optional cards: each owns one form field and links to the inventory. */
export const EXTRAS = [
  { id: "environment", field: "environment", label: "Environment", ariaLabel: "Add environment" },
  { id: "groups", field: "groups", label: "Groups", ariaLabel: "Add groups" },
  { id: "known-hosts", field: "known_hosts", label: "SSH keys", ariaLabel: "Add SSH host keys" },
] as const;

export type ExtraId = (typeof EXTRAS)[number]["id"];

export const EXTRA_FIELD = Object.fromEntries(EXTRAS.map((e) => [e.id, e.field])) as Record<
  ExtraId,
  (typeof EXTRAS)[number]["field"]
>;

export const isExtraId = (id: string): id is ExtraId => id in EXTRA_FIELD;

export const noopChangeHost = () => {};
export const noopRemoveHost = () => {};

export function newHostNodeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `host-${(crypto as any).randomUUID()}`;
  }
  return `host-${Math.random().toString(16).slice(2)}`;
}

/** The host names picked on the host cards among *nodes*, blanks skipped. */
export function selectedHosts(nodes: Node[]): string[] {
  return nodes.flatMap((n) => {
    if (n.type !== "host") return [];
    const trimmed = String((n.data as HostCardNodeData).value ?? "").trim();
    return trimmed ? [trimmed] : [];
  });
}
