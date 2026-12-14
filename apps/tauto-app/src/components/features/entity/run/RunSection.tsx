'use client';

import { Group, Paper, Stack, Text, ThemeIcon, Title } from '@mantine/core';

export function RunSection({
  title,
  description,
  icon,
  aside,
  children,
}: {
  title: string;
  description?: string;
  icon: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Paper withBorder radius="xl" p="md" className="border-line shadow-sm">
      <Group gap="sm" align="flex-start" mb="md" wrap="wrap" justify="space-between">
        <Group gap="sm" align="flex-start" wrap="nowrap">
          <ThemeIcon size={38} radius="lg" color="violet" variant="light">
            {icon}
          </ThemeIcon>
          <div className="min-w-0">
            <Title order={4}>{title}</Title>
            {description && (
              <Text size="sm" c="dimmed" mt={2}>
                {description}
              </Text>
            )}
          </div>
        </Group>
        {aside}
      </Group>
      {children}
    </Paper>
  );
}

export function KeyValueList({
  items,
}: {
  items: Array<{ label: string; value: React.ReactNode; valueColor?: string }>;
}) {
  return (
    <Stack gap="xs">
      {items.map((item) => (
        <div key={item.label} className="grid grid-cols-[minmax(88px,112px)_1fr] gap-x-4 gap-y-1">
          <Text size="sm" c="dimmed">
            {item.label}
          </Text>
          <Text
            size="sm"
            fw={600}
            className="min-w-0 break-words whitespace-pre-wrap leading-snug"
            c={item.valueColor}
          >
            {item.value}
          </Text>
        </div>
      ))}
    </Stack>
  );
}
