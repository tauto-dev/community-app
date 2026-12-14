import type { ReactNode } from 'react';
import { Stack, Text, ThemeIcon, Title } from '@mantine/core';

/** A chart with nothing to draw: no data yet, or none in the chosen filters. */
export function AnalyticsEmpty({
  icon,
  color,
  filtered,
  filteredHint,
  emptyHint,
}: {
  icon: ReactNode;
  color: string;
  filtered: boolean;
  filteredHint: string;
  emptyHint: string;
}) {
  return (
    <Stack gap="lg" align="center" className="py-8">
      <ThemeIcon size={80} radius="xl" variant="light" color={color} className="shadow-lg">
        {icon}
      </ThemeIcon>
      <div>
        <Title order={3} mb="xs" className="text-center text-content-secondary">
          {filtered ? 'No matching data' : 'No data available yet'}
        </Title>
        <Text size="md" c="dimmed" className="max-w-md text-center">
          {filtered ? filteredHint : emptyHint}
        </Text>
      </div>
    </Stack>
  );
}
