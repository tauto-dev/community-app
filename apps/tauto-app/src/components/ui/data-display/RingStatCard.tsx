'use client';

import { Badge, Group, Paper, Progress, RingProgress, Text } from '@mantine/core';
import type { ReactNode } from 'react';

interface RingSection {
  value: number;
  color: string;
  label?: string;
}

export interface RingStatCardProps {
  /** Label above the main value */
  label: string;
  /** Large numeric display value (e.g. "87%") */
  value: string | number;
  /** Small subtitle below value */
  subtitle: string;
  /** Small icon rendered inline before the label */
  icon?: ReactNode;
  /** Ring progress size */
  ringSize?: number;
  /** Ring thickness */
  ringThickness?: number;
  /** Sections for the ring progress */
  sections: RingSection[];
  /** Center label inside ring */
  ringLabel?: React.ReactNode;
  /** Optional badge list below the stat */
  badges?: Array<{ label: string; color: string }>;
  /**
   * Stretch to fill the grid row and add the hover-shadow treatment used by
   * the other "Usage This Period" tiles — off by default so existing callers
   * (AccessRiskSection, OpsHealthSection) render unchanged.
   */
  fullHeight?: boolean;
  /** 0-100: renders a linear accent bar under the main row, echoing the ring's own value. */
  progressValue?: number;
  /** Color for the accent bar. Defaults to violet. */
  progressColor?: string;
}

export function RingStatCard({
  label,
  value,
  subtitle,
  icon,
  ringSize = 120,
  ringThickness = 12,
  sections,
  ringLabel,
  badges,
  fullHeight = false,
  progressValue,
  progressColor = 'violet',
}: RingStatCardProps) {
  return (
    <Paper
      withBorder
      radius="md"
      p="md"
      className={fullHeight ? 'h-full flex flex-col justify-between transition-shadow duration-200 hover:shadow-md' : undefined}
    >
      <Group justify="space-between" align="center" wrap="nowrap">
        <div>
          <Group gap={6} align="center" wrap="nowrap">
            {icon}
            <Text size="sm" c="dimmed">{label}</Text>
          </Group>
          <Text size="xl" fw={700}>{value}</Text>
          <Text size="xs" c="dimmed">{subtitle}</Text>
        </div>
        <RingProgress
          size={ringSize}
          thickness={ringThickness}
          sections={sections.map((s) => ({ value: s.value, color: s.color }))}
          label={ringLabel}
        />
      </Group>
      {progressValue != null && (
        <Progress value={progressValue} color={progressColor} size={10} radius="xl" mt="sm" />
      )}
      {badges && badges.length > 0 && (
        <Group gap={6} mt="sm">
          {badges.map((badge) => (
            <Badge key={badge.label} variant="light" color={badge.color}>
              {badge.label}
            </Badge>
          ))}
        </Group>
      )}
    </Paper>
  );
}
