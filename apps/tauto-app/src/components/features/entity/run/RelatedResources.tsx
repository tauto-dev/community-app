'use client';

import {
  Badge,
  Group,
  Paper,
  Stack,
  Text,
  ThemeIcon,
  Tooltip,
} from '@mantine/core';
import {
  HiOutlineCollection,
  HiOutlineExclamationCircle,
  HiOutlineCheckCircle,
} from 'react-icons/hi';
import Link from 'next/link';
import { ROUTES } from '@/config/constants';
import type { RunRelatedResource } from '@/types/entities';

const RESOURCE_TYPE_LABELS: Record<string, string> = {
  credentials: 'Credential',
  hosts: 'Host',
  inventories: 'Inventory',
  plays: 'Play',
  projects: 'Project',
  'connected-networks': 'Network',
};

const RESOURCE_TYPE_COLORS: Record<string, string> = {
  credentials: 'orange',
  hosts: 'cyan',
  inventories: 'teal',
  plays: 'violet',
  projects: 'blue',
  'connected-networks': 'indigo',
};

interface Props {
  namespace: string;
  resources: RunRelatedResource[];
}

export default function RelatedResources({ namespace, resources }: Props) {
  if (!resources || resources.length === 0) return null;

  return (
    <Paper withBorder radius="md" p="md">
      <Group gap="xs" mb="sm">
        <HiOutlineCollection size={18} />
        <Text fw={600} size="sm">
          Related Resources
        </Text>
        <Badge size="sm" variant="light" color="gray">
          {resources.length}
        </Badge>
      </Group>

      <Stack gap="xs">
        {resources.map((r) => {
          const label = RESOURCE_TYPE_LABELS[r.resource_type] ?? r.resource_type;
          const color = RESOURCE_TYPE_COLORS[r.resource_type] ?? 'gray';

          return (
            <Paper
              key={`${r.resource_type}-${r.resource_id ?? r.resource_name}`}
              withBorder
              radius="sm"
              p="xs"
              className={
                r.exists
                  ? 'hover:bg-surface/50 transition-colors'
                  : 'bg-red-50/50 dark:bg-red-950/20 border-red-200/50 dark:border-red-800/30'
              }
            >
              <Group justify="space-between" wrap="nowrap" gap="xs">
                <Group gap="xs" wrap="nowrap" className="flex-1 min-w-0">
                  <ThemeIcon
                    size={24}
                    radius="sm"
                    variant="light"
                    color={r.exists ? color : 'red'}
                  >
                    {r.exists ? (
                      <HiOutlineCheckCircle size={14} />
                    ) : (
                      <HiOutlineExclamationCircle size={14} />
                    )}
                  </ThemeIcon>

                  <div className="flex-1 min-w-0">
                    <Group gap={4} wrap="nowrap">
                      <Badge size="xs" variant="light" color={color}>
                        {label}
                      </Badge>
                      {r.exists ? (
                        <Link
                          href={ROUTES.entityGet(namespace, r.resource_type, r.resource_name)}
                          className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline truncate"
                        >
                          {r.resource_name}
                        </Link>
                      ) : (
                        <Text size="sm" fw={500} className="truncate" c="dimmed">
                          {r.resource_name}
                        </Text>
                      )}
                    </Group>

                    {!r.exists && r.deleted_message && (
                      <Text size="xs" c="red" mt={2}>
                        {r.deleted_message}
                      </Text>
                    )}
                  </div>
                </Group>

                <Group gap={4} wrap="nowrap" className="flex-shrink-0">
                  {r.revision != null && (
                    <Tooltip label={`Revision used at run time`}>
                      <Badge size="xs" variant="outline" color="gray">
                        Rev {r.revision}
                      </Badge>
                    </Tooltip>
                  )}
                </Group>
              </Group>
            </Paper>
          );
        })}
      </Stack>
    </Paper>
  );
}
