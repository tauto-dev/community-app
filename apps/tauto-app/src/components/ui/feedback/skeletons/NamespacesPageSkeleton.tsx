/**
 * Namespaces Page Skeleton
 * Loading placeholder that mimics the redesigned namespace card grid layout.
 */

import { Card, Group, SimpleGrid, Skeleton, Stack } from '@mantine/core';

export default function NamespacesPageSkeleton() {
  return (
    <Stack gap="lg">
      {/* Title section */}
      <Stack gap={4}>
        <Skeleton height={28} width={160} radius="sm" />
        <Skeleton height={14} width={300} radius="sm" />
      </Stack>

      {/* Toolbar: search + badge + button */}
      <Group justify="space-between" align="center">
        <Group gap="sm">
          <Skeleton height={34} width={240} radius="sm" />
          <Skeleton height={26} width={80} radius="xl" />
        </Group>
        <Skeleton height={36} width={160} radius="md" />
      </Group>

      {/* Namespace cards grid */}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={`ns-${i}`} withBorder radius="md" shadow="xs" padding="lg">
            <Stack gap="md">
              {/* Header: avatar + name + badge */}
              <Group justify="space-between" wrap="nowrap" align="flex-start">
                <Group gap="sm" wrap="nowrap">
                  <Skeleton height={40} width={40} radius="md" />
                  <Stack gap={4}>
                    <Skeleton height={16} width={100} radius="sm" />
                    <Skeleton height={18} width={52} radius="xl" />
                  </Stack>
                </Group>
                <Skeleton height={28} width={28} radius="sm" />
              </Group>

              {/* Action buttons */}
              <Group gap="xs">
                <Skeleton height={32} style={{ flex: 1 }} radius="md" />
                <Skeleton height={32} width={90} radius="md" />
              </Group>
            </Stack>
          </Card>
        ))}
      </SimpleGrid>
    </Stack>
  );
}
