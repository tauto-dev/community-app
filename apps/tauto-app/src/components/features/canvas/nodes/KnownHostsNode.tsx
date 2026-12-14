import type { NodeProps } from "@xyflow/react";
import { Stack, Text, Textarea } from "@mantine/core";
import { HiOutlineKey } from "react-icons/hi";
import { HiOutlineNoSymbol } from "react-icons/hi2";
import ViewNodeShell, { type NodeAction } from "@/components/features/canvas/flow/ViewNodeShell";
import { pinnedHosts } from "./knownHosts";

/**
 * Pinned SSH host keys (the inventory's known_hosts).
 *
 * mode "edit" — the same textarea as the form view (inventory builder).
 * mode "view" — which hosts have a pinned key (inventory viewer).
 */
type KnownHostsNodeData = {
  mode?: "edit" | "view";
  form?: any;
  onRemove?: () => void;
  knownHosts?: string;
} & Record<string, unknown>;

export default function KnownHostsNode({ data, selected }: NodeProps) {
  const d = data as KnownHostsNodeData;

  if (d.mode === "view") {
    const hosts = pinnedHosts(d.knownHosts ?? "");
    return (
      <ViewNodeShell label="SSH host keys" icon={<HiOutlineKey size={14} />} accent="gray" selected={selected} handles={{ source: true }}>
        <Stack gap={4}>
          <Text size="xs" fw={600}>
            {hosts.length} pinned key{hosts.length === 1 ? "" : "s"}
          </Text>
          {hosts.slice(0, 5).map((host) => (
            <Text key={host} size="xs" c="dimmed" ff="monospace" truncate>
              {host}
            </Text>
          ))}
          {hosts.length > 5 && <Text size="xs" c="dimmed">+{hosts.length - 5} more</Text>}
        </Stack>
      </ViewNodeShell>
    );
  }

  const actions: NodeAction[] = d.onRemove
    ? [{ label: "Remove pinned keys", icon: <HiOutlineNoSymbol size={14} />, color: "orange", onClick: (e) => { e.stopPropagation(); d.onRemove!(); } }]
    : [];

  return (
    <ViewNodeShell label="SSH host keys" icon={<HiOutlineKey size={14} />} accent="gray" selected={selected} handles={{ source: true }} actions={actions}>
      <Textarea
        size="xs"
        label="known_hosts"
        description="One line per host, as printed by ssh-keyscan. Runs refuse a host whose key is missing or changed."
        placeholder="web-1.example.com ssh-ed25519 AAAAC3Nza..."
        autosize
        minRows={3}
        maxRows={8}
        styles={{ input: { fontFamily: "var(--mantine-font-family-monospace)" } }}
        classNames={{ input: "nodrag nopan nowheel" }}
        {...d.form.getInputProps("known_hosts")}
      />
    </ViewNodeShell>
  );
}
