import {
  Container,
  Group,
  Paper,
  Skeleton,
  Stack,
  Divider,
  SimpleGrid,
} from '@mantine/core';

export default function AccountSkeleton() {
  return (
    <Container size="md" py="md">
      <Stack gap="xl">
        {/* Back nav */}
        <Skeleton height={16} width={130} radius="sm" />

        {/* Profile header card */}
        <Paper withBorder radius="lg" p="xl">
          <Group justify="space-between" wrap="wrap" gap="lg">
            <Group gap="lg" align="center">
              <Skeleton height={56} width={56} circle />
              <Stack gap={6}>
                <Skeleton height={22} width={160} radius="sm" />
                <Skeleton height={14} width={90} radius="xl" />
              </Stack>
            </Group>
            <Group gap="xs">
              <Skeleton height={34} width={110} radius="md" />
              <Skeleton height={34} width={80} radius="md" />
            </Group>
          </Group>
        </Paper>

        {/* Tabs bar */}
        <Group gap="xs">
          <Skeleton height={36} width={110} radius="md" />
          <Skeleton height={36} width={100} radius="md" />
        </Group>

        {/* Tab content */}
        <Stack gap="md">
          <Paper withBorder radius="md" p="lg">
            <Stack gap="md">
              <Group gap="sm">
                <Skeleton height={32} width={32} radius="md" />
                <Stack gap={4}>
                  <Skeleton height={14} width={120} radius="sm" />
                  <Skeleton height={11} width={200} radius="sm" />
                </Stack>
              </Group>
              <Divider />
              <SimpleGrid cols={2} spacing="sm">
                <Skeleton height={34} radius="md" />
                <Skeleton height={34} radius="md" />
              </SimpleGrid>
            </Stack>
          </Paper>

          <Paper withBorder radius="md" p="lg">
            <Stack gap="sm">
              <Skeleton height={14} width={90} radius="sm" />
              <Skeleton height={12} width="70%" radius="sm" />
              <Skeleton height={34} width={140} radius="md" />
            </Stack>
          </Paper>
        </Stack>
      </Stack>
    </Container>
  );
}
