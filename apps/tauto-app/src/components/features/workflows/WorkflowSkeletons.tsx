import { Container, Group, Paper, Skeleton, Stack } from "@mantine/core";

/** Placeholder rows of a table inside its card. */
function TableCard({ rows }: { rows: number }) {
  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <Skeleton height={14} width={120} radius="sm" />
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} height={28} radius="sm" />
        ))}
      </Stack>
    </Paper>
  );
}

/** The workflows page while it loads: header, workflows table, latest runs. */
export function WorkflowsListSkeleton() {
  return (
    <Container size="lg" py="md" aria-busy="true" aria-label="Loading workflows">
      <Stack gap="lg">
        <Group justify="space-between">
          <Stack gap={6}>
            <Skeleton height={28} width={160} radius="sm" />
            <Skeleton height={14} width={360} radius="sm" />
          </Stack>
          <Skeleton height={36} width={140} radius="md" />
        </Group>
        <TableCard rows={4} />
        <TableCard rows={5} />
      </Stack>
    </Container>
  );
}

/** A workflow or a workflow run while it loads: title, the graph, then a card below it. */
export function WorkflowDetailSkeleton() {
  return (
    <Container size="lg" py="md" aria-busy="true" aria-label="Loading workflow">
      <Stack gap="md">
        <Skeleton height={28} width={220} radius="sm" />
        <Paper withBorder radius="md" p="md">
          <Stack gap="sm">
            <Group grow>
              <Skeleton height={36} radius="md" />
              <Skeleton height={36} radius="md" />
            </Group>
            <Skeleton height={420} radius="md" />
          </Stack>
        </Paper>
        <TableCard rows={3} />
      </Stack>
    </Container>
  );
}

/** Inside the workflow modal while it loads: the name fields, the canvas, the inspector. */
export function WorkflowModalSkeleton() {
  return (
    <Stack gap="md" aria-busy="true" aria-label="Loading workflow">
      <Group grow>
        <Skeleton height={36} radius="md" />
        <Skeleton height={36} radius="md" />
      </Group>
      <Skeleton height={520} radius="md" />
      <Paper withBorder radius="md" p="md">
        <Stack gap="sm">
          <Skeleton height={14} width={140} radius="sm" />
          <Skeleton height={36} radius="md" />
          <Skeleton height={36} radius="md" />
        </Stack>
      </Paper>
    </Stack>
  );
}
