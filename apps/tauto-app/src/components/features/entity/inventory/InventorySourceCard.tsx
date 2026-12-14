import { Paper, Stack, Text } from "@mantine/core";
import { getConnectedNetworkItems } from "@/edition/server";
import { ForbiddenError } from "@/lib/api/errors";
import {
  getCredentialNamesByType,
  getInventorySource,
  getSyncedHosts,
} from "@/server/services/api.service";
import InventorySourcePanel from "./InventorySourcePanel";

/** The inventory's cloud source (dynamic inventory), shown on its detail page. */
export default async function InventorySourceCard({
  namespace,
  name,
}: {
  namespace: string;
  name: string;
}) {
  const [source, credentials, networks] = await Promise.all([
    getInventorySource(namespace, name),
    getCredentialNamesByType(namespace, ["aws", "azure", "gcp", "vmware", "server"]),
    getConnectedNetworkItems(namespace, 100)
      .then((items) => items?.map((n) => n.name))
      .catch((error) => {
        if (error instanceof ForbiddenError) return [];
        throw error;
      }),
  ]);
  const synced = source ? await getSyncedHosts(namespace, name) : { hosts: [], total: 0 };

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <div>
          <Text fw={600}>Cloud source</Text>
          <Text size="xs" c="dimmed">
            Lists machines from a cloud account with an Ansible inventory plugin. Synced hosts
            join this inventory&apos;s own hosts when a play runs. Syncs are free.
          </Text>
        </div>
        <InventorySourcePanel
          namespace={namespace}
          inventory={name}
          source={source}
          credentials={credentials}
          networks={networks}
          syncedHosts={synced.hosts}
          syncedTotal={synced.total}
        />
      </Stack>
    </Paper>
  );
}
