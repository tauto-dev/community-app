"use client";

import { LocalTime } from "@/components/ui/data-display/LocalTime";
import Link from "next/link";
import { Anchor, Badge, Button, Group, Pagination, Paper, Select, Stack, Table, Text, TextInput } from "@mantine/core";
import { HiOutlineDownload, HiOutlineShieldCheck } from "react-icons/hi";
import { ROUTES } from "@/config/constants";
import type { AuditEvent } from "@/types";

export interface AuditFilters {
  actor?: string;
  action?: string;
  resource_type?: string;
  search?: string;
}

const ACTIONS = [
  "create", "update", "delete", "start", "cancel", "stop", "sign_in", "launch", "approve", "deny",
];
const TYPES = [
  "plays", "runs", "schedules", "workflows", "projects", "inventories", "hosts", "credentials",
  "connected-networks", "notifications", "roles", "members", "runners", "sso", "scim-seats",
];
const ACTION_COLOR: Record<string, string> = {
  create: "teal",
  delete: "red",
  update: "blue",
  start: "violet",
  sign_in: "cyan",
};

function query(namespace: string, filters: AuditFilters, page?: number) {
  const params = new URLSearchParams({ namespace });
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  if (page && page > 1) params.set("page", String(page));
  return params;
}

/**
 * Read-only audit log. Filters are a plain GET form: the page re-renders on
 * the server with the new query, so there is no client state to keep in sync.
 */
export default function AuditLogPanel({
  namespace,
  events,
  filters,
  page,
  totalPages,
  total,
}: {
  namespace: string;
  events: AuditEvent[];
  filters: AuditFilters;
  page: number;
  totalPages: number;
  total: number;
}) {
  const pageHref = (p: number) => {
    const params = query(namespace, filters, p);
    params.delete("namespace");
    return `${ROUTES.audit(namespace)}?${params}`;
  };
  const controlPage = (control: string) =>
    control === "next" ? Math.min(page + 1, totalPages)
      : control === "previous" ? Math.max(page - 1, 1)
        : control === "first" ? 1
          : totalPages;

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end">
        <div>
          <Group gap="xs">
            <HiOutlineShieldCheck size={20} />
            <Text fw={600} size="lg">Audit log</Text>
          </Group>
          <Text size="sm" c="dimmed">
            Who created, changed or removed what, who started or stopped runs, and who signed in
            through SSO. {total} events.
          </Text>
        </div>
        <Button
          component="a"
          href={`/api/v1/audit/export?${query(namespace, filters)}`}
          variant="light"
          leftSection={<HiOutlineDownload size={16} />}
        >
          Export CSV
        </Button>
      </Group>

      <form method="get">
        <Group align="flex-end" gap="sm" wrap="wrap">
          <TextInput name="actor" label="Who" placeholder="user name" defaultValue={filters.actor} />
          <Select name="action" label="Action" data={ACTIONS} defaultValue={filters.action ?? null} clearable />
          <Select name="resource_type" label="Resource" data={TYPES} defaultValue={filters.resource_type ?? null} clearable />
          <TextInput name="search" label="Name contains" defaultValue={filters.search} />
          <Button type="submit" variant="default">Filter</Button>
          <Anchor component={Link} href={ROUTES.audit(namespace)} size="sm">Clear</Anchor>
        </Group>
      </form>

      <Paper withBorder radius="md">
        <Table.ScrollContainer minWidth={720}>
          <Table verticalSpacing="xs" highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>When</Table.Th>
                <Table.Th>Who</Table.Th>
                <Table.Th>Action</Table.Th>
                <Table.Th>Resource</Table.Th>
                <Table.Th>Changed</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {events.map((e) => (
                <Table.Tr key={`${e.at}-${e.request_id}-${e.action}-${e.resource_type}-${e.resource_name}`}>
                  <Table.Td className="whitespace-nowrap"><LocalTime value={e.at} /></Table.Td>
                  <Table.Td>{e.actor}</Table.Td>
                  <Table.Td>
                    <Badge variant="light" color={ACTION_COLOR[e.action] ?? "gray"}>{e.action}</Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{e.resource_name}</Text>
                    <Text size="xs" c="dimmed">{e.resource_type}</Text>
                  </Table.Td>
                  <Table.Td><Text size="xs" c="dimmed">{e.detail}</Text></Table.Td>
                </Table.Tr>
              ))}
              {events.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={5}><Text size="sm" c="dimmed">No events match.</Text></Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Paper>

      {totalPages > 1 && (
        <Pagination
          total={totalPages}
          value={page}
          getItemProps={(p) => ({ component: Link, href: pageHref(p) })}
          getControlProps={(control) => ({ component: Link, href: pageHref(controlPage(control)) })}
        />
      )}
    </Stack>
  );
}
