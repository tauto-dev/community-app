'use client';

import { Badge, Text } from '@mantine/core';
import { DISPLAY_LABELS, runnerLabel, runnerColor } from './runner';

export default function ExecutionTargetCell({
  value,
  entity,
}: {
  value?: string | null;
  entity?: { runner_name?: string | null };
}) {
  const label = runnerLabel(value, entity?.runner_name);
  if (!label) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        —
      </Text>
    );
  }

  return (
    <Badge
      size="sm"
      variant="light"
      color={runnerColor(value)}
      radius="sm"
      title={DISPLAY_LABELS[value ?? '']}
      // Runner names are case-sensitive identifiers; don't uppercase them.
      tt={entity?.runner_name ? 'none' : undefined}
    >
      {label}
    </Badge>
  );
}
