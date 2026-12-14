import type { Metadata } from "next";
import { Container, Stack, Title } from "@mantine/core";
import { WorkflowCreateView } from "@/components/features/workflows/WorkflowViews";

export const metadata: Metadata = { title: "New workflow" };

export default async function CreateWorkflowPage({ params }: { params: Promise<{ namespace: string }> }) {
  const { namespace } = await params;
  return (
    <Container size="xl" py="md">
      <Stack gap="md">
        <Title order={2}>New workflow</Title>
        <WorkflowCreateView namespace={namespace} />
      </Stack>
    </Container>
  );
}
