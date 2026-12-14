import { Paper, Stack, Text } from "@mantine/core";
import { getWebhooks } from "@/server/services/api.service";
import TriggersPanel from "./TriggersPanel";

/** Webhooks (and, for a play, its provisioning callback), on the play or workflow page. */
export default async function TriggersCard({
  namespace,
  target,
  callbackEnabled,
}: {
  namespace: string;
  target: { play?: string; workflow?: string };
  callbackEnabled?: boolean;
}) {
  const webhooks = await getWebhooks(namespace, target);
  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <div>
          <Text fw={600}>Triggers</Text>
          <Text size="xs" c="dimmed">
            Start this {target.play ? "play" : "workflow"} from a Git push
            {target.play ? ", or from a new machine asking for its configuration" : ""}.
          </Text>
        </div>
        <TriggersPanel
          namespace={namespace}
          target={target}
          webhooks={webhooks}
          callbackEnabled={callbackEnabled}
        />
      </Stack>
    </Paper>
  );
}
