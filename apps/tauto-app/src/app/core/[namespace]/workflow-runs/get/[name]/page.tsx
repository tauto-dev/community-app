import type { Metadata } from "next";
import { Container, Stack, Title } from "@mantine/core";
import WorkflowRunView from "@/components/features/workflows/WorkflowRunView";
import { getWorkflowRun } from "@/server/services/api.service";

export const metadata: Metadata = { title: "Workflow run" };

export default async function WorkflowRunPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  const run = await getWorkflowRun(namespace, decodeURIComponent(name));

  return (
    <Container size="lg" py="md">
      <Stack gap="md">
        <Title order={2}>{run.name}</Title>
        <WorkflowRunView namespace={namespace} run={run} />
      </Stack>
    </Container>
  );
}
