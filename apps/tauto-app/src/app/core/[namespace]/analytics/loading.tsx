import { Container, SimpleGrid, Skeleton, Stack } from '@mantine/core';

/** Header, range picker and chart cards, so the dashboard does not reflow when it lands. */
export default function Loading() {
  return (
    <Container size="xl" py="md" aria-busy="true" aria-label="Loading analytics">
      <Stack gap="md">
        <Skeleton height={32} width="30%" radius="sm" />
        <Skeleton height={36} width={240} radius="sm" />
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} height={280} radius="md" />
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  );
}
