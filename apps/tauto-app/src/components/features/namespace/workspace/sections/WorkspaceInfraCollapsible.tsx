import Link from "next/link";
import { Button, Group, Paper, Text } from "@mantine/core";
import { HiOutlineBell, HiOutlineServer, HiOutlineShieldCheck } from "react-icons/hi";
import { ROUTES } from "@/config/constants";
import type { RunnersList, WorkspaceCapabilities } from "@/types";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";
import { CollapsibleSection } from "@/components/features/namespace/workspace/components/CollapsibleSection";
import KubernetesClusterCard from "@/components/features/namespace/workspace/components/KubernetesClusterCard";
import type { useK8sActions } from "@/components/features/namespace/workspace/hooks/useK8sActions";

/** Infrastructure: where plays run — the managed cluster and the external runners — and how each is billed. */
export function WorkspaceInfraCollapsible({
  namespace,
  runners,
  capabilities,
  k8s,
}: {
  namespace: string;
  runners?: RunnersList;
  capabilities: WorkspaceCapabilities;
  k8s: ReturnType<typeof useK8sActions>;
}) {
  return (
    <CollapsibleSection
      id="section-infra"
      title="Infrastructure"
      description="Where plays run: the managed cluster and your external runners."
      icon={HiOutlineServer}
    >
      {capabilities.kubernetes.read.unavailable ? null : capabilities.kubernetes.read.allowed ? (
        <KubernetesClusterCard
          namespace={namespace}
          runners={runners}
          canWrite={capabilities.kubernetes.write.allowed}
          writeDisabledReason={capabilities.kubernetes.write.reason}
          k8s={k8s}
        />
      ) : (
        <ForbiddenResource resource="kubernetes" namespace={namespace} requiredPermission="kubernetes:r" />
      )}
      <Paper withBorder radius="md" p="sm" mt="md">
        <Group justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <HiOutlineBell size={18} />
            <div>
              <Text fw={600} size="sm">Run notifications</Text>
              <Text size="xs" c="dimmed">Webhook, Slack or email when runs fail, succeed or are cancelled.</Text>
            </div>
          </Group>
          <Button component={Link} href={ROUTES.notifications(namespace)} variant="light" size="xs">
            Manage
          </Button>
        </Group>
      </Paper>
      <Paper withBorder radius="md" p="sm" mt="sm">
        <Group justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <HiOutlineShieldCheck size={18} />
            <div>
              <Text fw={600} size="sm">Audit log</Text>
              <Text size="xs" c="dimmed">Who changed what and who ran what. Needs the security permission.</Text>
            </div>
          </Group>
          <Button component={Link} href={ROUTES.audit(namespace)} variant="light" size="xs">
            Open
          </Button>
        </Group>
      </Paper>
    </CollapsibleSection>
  );
}
