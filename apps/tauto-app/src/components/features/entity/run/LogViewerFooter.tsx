'use client';

import { Badge, Box, Group, Text } from '@mantine/core';

interface LogViewerFooterProps {
  lineCount: number;
  filteredFromCount?: number;
  isLive: boolean;
  pollInterval: number;
  statusLabel: string;
  statusCssKey: string;
}

/** Log viewer footer: line count, live-polling badge, terminal status badge. */
export function LogViewerFooter({
  lineCount,
  filteredFromCount,
  isLive,
  pollInterval,
  statusLabel,
  statusCssKey,
}: LogViewerFooterProps) {
  return (
    <Box px="md" py={8} className="border-t border-line bg-surface/70">
      <Group justify="space-between" align="center">
        <Text size="xs" c="dimmed">
          {lineCount} line{lineCount !== 1 ? 's' : ''}
          {filteredFromCount != null ? ` (filtered from ${filteredFromCount})` : ''}
        </Text>
        <Group gap="xs">
          {isLive && (
            <Badge
              size="xs"
              color="violet"
              variant="light"
              leftSection={
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse" />
              }
            >
              Polling every {pollInterval / 1000}s
            </Badge>
          )}
          {!isLive && statusLabel && (
            <Badge size="xs" variant="light" style={{ color: `var(--color-status-${statusCssKey}-text)`, backgroundColor: `var(--color-status-${statusCssKey}-bg)`, borderColor: `var(--color-status-${statusCssKey}-border)` }}>
              {statusLabel}
            </Badge>
          )}
        </Group>
      </Group>
    </Box>
  );
}
