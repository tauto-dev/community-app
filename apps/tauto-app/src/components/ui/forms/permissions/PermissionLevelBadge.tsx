"use client";
import { Badge, Text, Tooltip } from '@mantine/core';
import { Level, LEVEL_META } from './types';

// Read-only rendering of a granted level. A detail page states a fact, so it
// gets a label — not the editable 4-segment control greyed out, which drew
// four buttons and a radiogroup per row (32 dead controls for 8 endpoints)
// to say one word each, and put all of them in the accessibility tree as
// options nobody can choose.
export default function PermissionLevelBadge({ level }: { level: Level }) {
  const meta = LEVEL_META[level];

  // Absence isn't a grant — rendering it as a coloured chip would give
  // "no access" the same visual weight as an actual permission.
  if (level === 'none') {
    return <Text size="sm" c="dimmed" fs="italic">{meta.label}</Text>;
  }

  return (
    <Tooltip label={meta.label} withArrow openDelay={300}>
      <Badge
        size="sm"
        radius="sm"
        variant="filled"
        style={{ backgroundColor: meta.bg, color: meta.fg }}
      >
        {meta.shortLabel}
      </Badge>
    </Tooltip>
  );
}
