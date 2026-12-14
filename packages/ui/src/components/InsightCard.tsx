'use client';

import type { ReactNode } from 'react';
import { Group, Paper, Stack, Text, ThemeIcon } from '@mantine/core';
import { EmptyState } from './EmptyState';

interface InsightCardProps {
  title: string;
  description?: string;
  icon: ReactNode;
  iconColor?: string;
  /** Optional content rendered on the right side of the header (e.g. a total). */
  headerRight?: ReactNode;
  /** When true, renders the empty state instead of children. */
  isEmpty?: boolean;
  emptyMessage?: string;
  emptyIcon?: ReactNode;
  children: ReactNode;
}

/**
 * Shared chrome for an Insights chart card: bordered Paper, icon + title +
 * description header, and a built-in empty state. Keeps every card in the
 * Insights section visually consistent and avoids repeated boilerplate.
 */
export function InsightCard({
  title,
  description,
  icon,
  iconColor,
  headerRight,
  isEmpty = false,
  emptyMessage = 'No data for the selected range.',
  emptyIcon,
  children,
}: InsightCardProps) {
  return (
    <Paper withBorder radius="lg" p="lg" className="h-full">
      <Stack gap="md" className="h-full">
        <Group justify="space-between" align="flex-start" wrap="nowrap" gap="sm">
          <Group gap="sm" align="flex-start" wrap="nowrap">
            <ThemeIcon variant="light" color={iconColor} size="lg" radius="md">
              {icon}
            </ThemeIcon>
            <div>
              <Text fw={600} size="sm">
                {title}
              </Text>
              {description && (
                <Text size="xs" c="dimmed" className="leading-snug">
                  {description}
                </Text>
              )}
            </div>
          </Group>
          {headerRight}
        </Group>

        {isEmpty ? (
          <EmptyState compact title="No data yet" description={emptyMessage} icon={emptyIcon} />
        ) : (
          children
        )}
      </Stack>
    </Paper>
  );
}
