import type { Metadata } from "next";
import { Container, Stack, Title } from "@mantine/core";
import { WorkflowDetailView } from "@/components/features/workflows/WorkflowViews";

export const metadata: Metadata = { title: "Workflow" };

export default async function WorkflowPage({ params }: { params: Promise<{ namespace: string; name: string }> }) {
  const { namespace, name: rawName } = await params;
  const name = decodeURIComponent(rawName);
  return (
    <Container size="xl" py="md">
      <Stack gap="md">
        <Title order={2}>{name}</Title>
        <WorkflowDetailView namespace={namespace} name={name} />
      </Stack>
    </Container>
  );
}
