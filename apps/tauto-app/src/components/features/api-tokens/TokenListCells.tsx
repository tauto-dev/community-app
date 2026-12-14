/**
 * Cell components for API Token List table columns
 */

'use client';

import { memo } from 'react';
import { Badge, Text, Stack, Group } from '@mantine/core';
import { HiOutlineCheck, HiOutlineX } from 'react-icons/hi';
import { HIDDEN_PERMISSIONS, ACTION_LABELS } from './constants';
import type { APIToken, GranularPermissions, PermissionAction } from '@/types/api-token.types';

export const TokenNameCell = memo(function TokenNameCell({ value, entity }: { value: string; entity: APIToken }) {
  return (
    <Stack gap={2} align="flex-start">
      <Text fw={500} size="sm">{value}</Text>
      {/* Own line: beside a wrapping name the narrow column crushed it to an empty pill. */}
      {entity.is_mcp && <Badge size="xs" variant="light" className="shrink-0">MCP</Badge>}
      {entity.description && (
        <Text size="xs" c="dimmed" lineClamp={1}>{entity.description}</Text>
      )}
    </Stack>
  );
});

export const TokenLastCharsCell = memo(function TokenLastCharsCell({ value }: { value: string }) {
  return <code className="text-xs bg-surface-2 px-1.5 py-0.5 rounded">...{value}</code>;
});

export const NamespaceCell = memo(function NamespaceCell({ value }: { value: string | null | undefined }) {
  if (!value) return <Text size="xs" c="dimmed">—</Text>;
  return <Badge size="sm" variant="light" color="violet">{value}</Badge>;
});

export const PermissionsCell = memo(function PermissionsCell({ value }: { value: GranularPermissions }) {
  const entries = Object.entries(value || {}).filter(([resource]) => !HIDDEN_PERMISSIONS.includes(resource));
  
  if (entries.length === 0) {
    return <Text size="xs" c="dimmed">No permissions</Text>;
  }

  return (
    <Group gap={4} wrap="wrap">
      {entries.slice(0, 3).map(([resource, actions]) => (
        <Badge key={resource} size="xs" variant="light">
          {resource.replace(/_/g, ' ')}
          <Text component="span" size="xs" ml={4} c="dimmed">
            ({(actions as PermissionAction[]).map(a => ACTION_LABELS[a]).join('/')})
          </Text>
        </Badge>
      ))}
      {entries.length > 3 && (
        <Badge size="xs" variant="outline" color="gray">+{entries.length - 3}</Badge>
      )}
    </Group>
  );
});

export const ExpiresAtCell = memo(function ExpiresAtCell({ value, entity }: { value: string | null; entity?: APIToken }) {
  // MCP access tokens live one hour and are renewed by the client until revoked.
  if (entity?.is_mcp) return <Text size="xs" c="dimmed">Auto-renewed</Text>;
  if (!value) return <Text size="xs" c="dimmed">Never</Text>;
  
  const isExpired = new Date(value) < new Date();
  return (
    <Stack gap={2}>
      <Text size="xs">{new Date(value).toLocaleDateString('en-US', { timeZone: 'UTC' })}</Text>
      {isExpired && (
        <Badge size="xs" color="red" variant="light">Expired</Badge>
      )}
    </Stack>
  );
});

export const LastUsedCell = memo(function LastUsedCell({ value }: { value: string | null }) {
  if (!value) return <Text size="xs" c="dimmed">Never</Text>;
  return <Text size="xs">{new Date(value).toLocaleDateString('en-US', { timeZone: 'UTC' })}</Text>;
});

export const StatusCell = memo(function StatusCell({ value }: { value: boolean }) {
  return value ? (
    <Badge size="sm" color="green" variant="light" leftSection={<HiOutlineCheck size={12} />}>
      Active
    </Badge>
  ) : (
    <Badge size="sm" color="gray" variant="light" leftSection={<HiOutlineX size={12} />}>
      Revoked
    </Badge>
  );
});

