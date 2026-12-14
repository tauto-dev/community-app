import {
  Container,
  Group,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
} from '@mantine/core';

interface EntityDetailSkeletonProps {
  fields?: number;
}

export default function EntityDetailSkeleton({
  fields = 6,
}: EntityDetailSkeletonProps) {
  return (
    <Container size="xl" className="py-2">
      <Stack gap="lg">
        {/* Gradient resource header skeleton */}
        <Paper
          p="lg"
          radius="md"
          style={{
            background: 'linear-gradient(135deg, var(--mantine-color-violet-6) 0%, var(--mantine-color-indigo-6) 100%)',
          }}
        >
          <Group justify="space-between" align="flex-start" wrap="wrap" gap="md">
            <Stack gap={6}>
              <Group gap="sm">
                <Skeleton height={18} width={70} radius="sm" style={{ opacity: 0.5 }} />
                <Skeleton height={12} width={90} radius="sm" style={{ opacity: 0.4 }} />
              </Group>
              <Skeleton height={28} width={220} radius="sm" style={{ opacity: 0.5 }} />
            </Stack>
            <Group gap="xs">
              <Skeleton height={34} width={80} radius="md" style={{ opacity: 0.5 }} />
              <Skeleton height={34} width={80} radius="md" style={{ opacity: 0.5 }} />
            </Group>
          </Group>
        </Paper>

        {/* Properties card skeleton */}
        <Paper p="xl" radius="md" withBorder>
          <Stack gap="lg">
            <Skeleton height={18} width={120} radius="sm" />
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              {Array.from({ length: fields }).map((_, i) => (
                <Stack key={`field-${i}`} gap={4}>
                  <Skeleton height={12} width="30%" radius="sm" />
                  <Skeleton height={18} width="70%" radius="sm" />
                </Stack>
              ))}
            </SimpleGrid>
          </Stack>
        </Paper>

        {/* Related resources skeleton */}
        <Paper p="xl" radius="md" withBorder>
          <Stack gap="md">
            <Skeleton height={16} width={160} radius="sm" />
            {Array.from({ length: 3 }).map((_, i) => (
              <Group key={`related-${i}`} gap="md" wrap="nowrap">
                <Skeleton height={12} style={{ flex: 2 }} radius="sm" />
                <Skeleton height={12} style={{ flex: 1 }} radius="sm" />
                <Skeleton height={12} style={{ flex: 1 }} radius="sm" />
              </Group>
            ))}
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}
