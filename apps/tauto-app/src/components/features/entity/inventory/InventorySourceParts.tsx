"use client";

import Link from "next/link";
import { Alert, Badge, Group, Stack, Table, Text } from "@mantine/core";
import { LocalTime } from "@/components/ui/data-display/LocalTime";
import { ROUTES } from "@/config/constants";
import type { InventorySource, SyncedHost } from "@/types";

const formatTime = (iso?: string | null) => (iso ? <LocalTime value={iso} /> : "never");

/** A saved source: its host count, last and next sync, its sync run, and the last error. */
export function SourceStatus({ namespace, source }: { namespace: string; source: InventorySource }) {
  return (
    <>
      <Group gap="xs" wrap="wrap">
        <Badge variant="light" color={source.last_error ? "red" : "teal"}>
          {source.host_count} hosts
        </Badge>
        <Text size="xs" c="dimmed">
          Last sync: {formatTime(source.synced_at)}
          {source.next_sync_at && <> · next: {formatTime(source.next_sync_at)}</>}
        </Text>
        {source.last_sync_run_name && (
          <Text
            size="xs"
            component={Link}
            href={ROUTES.run(namespace, source.last_sync_run_name)}
            c="violet"
          >
            Sync run
          </Text>
        )}
      </Group>
      {source.last_error && (
        <Alert color="red" variant="light" p="xs">
          <Text size="sm">{source.last_error}</Text>
        </Alert>
      )}
    </>
  );
}

/** The hosts the last sync found; the page sends the first few of `total`. */
export function SyncedHostsTable({ hosts, total }: { hosts: SyncedHost[]; total: number }) {
  return (
    <Stack gap={4}>
      <Text size="sm" fw={500}>
        Synced hosts
        {total > hosts.length
          ? ` (first ${hosts.length} of ${total})`
          : ""}
      </Text>
      <Table striped withTableBorder fz="sm">
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Name</Table.Th>
            <Table.Th>Address</Table.Th>
            <Table.Th>Groups</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {hosts.map((host) => (
            <Table.Tr key={host.name}>
              <Table.Td>{host.name}</Table.Td>
              <Table.Td>{String(host.vars?.ansible_host ?? "—")}</Table.Td>
              <Table.Td>{host.groups.join(", ") || "—"}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
