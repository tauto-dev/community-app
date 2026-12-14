'use client';

import type { ReactNode } from 'react';
import { Group, Paper, SimpleGrid, type SimpleGridProps } from '@mantine/core';

export interface EntityCardGridProps {
  /** Section header (e.g. SectionTitle) */
  header: ReactNode;
  /** Action buttons shown in the header row */
  headerActions?: ReactNode;
  /** Grid column configuration */
  cols?: SimpleGridProps['cols'];
  /** Grid spacing */
  spacing?: SimpleGridProps['spacing'];
  children: ReactNode;
}

/**
 * Reusable section layout: Paper > header row > SimpleGrid of cards.
 * Used by workspace sections (TeamSnapshot, RoleCoverage, etc.).
 */
export function EntityCardGrid({
  header,
  headerActions,
  cols = { base: 1, sm: 2, lg: 3 },
  spacing = 'md',
  children,
}: EntityCardGridProps) {
  return (
    <Paper withBorder radius="lg" p="lg">
      <Group justify="space-between" align="baseline" mb="md" wrap="wrap">
        {header}
        {headerActions && <Group gap="xs">{headerActions}</Group>}
      </Group>
      <SimpleGrid cols={cols} spacing={spacing}>
        {children}
      </SimpleGrid>
    </Paper>
  );
}
