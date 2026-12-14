"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  Button,
  Group,
  Select,
  Skeleton,
  Stack,
  Switch,
  TextInput,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { HiOutlineRefresh, HiOutlineTrash } from "react-icons/hi";
import {
  deleteInventorySource,
  saveInventorySource,
  syncInventorySource,
} from "@/server/actions/inventory-source.actions";
import { notifyActionResult } from "@/lib/notifications";
import type { CredentialType, InventoryPlugin, InventorySource, SyncedHost } from "@/types";
import { SourceStatus, SyncedHostsTable } from "./InventorySourceParts";

// Plugin → the credential type it reads; mirrors PLUGIN_CREDENTIAL in the API.
const PLUGINS: { value: InventoryPlugin; label: string; credential: CredentialType }[] = [
  { value: "aws_ec2", label: "AWS EC2", credential: "aws" },
  { value: "azure_rm", label: "Azure virtual machines", credential: "azure" },
  { value: "gcp_compute", label: "Google Compute Engine", credential: "gcp" },
  { value: "vmware_vm_inventory", label: "VMware vCenter", credential: "vmware" },
];

const EXAMPLES: Record<InventoryPlugin, string> = {
  aws_ec2: "regions:\n  - eu-west-3\nkeyed_groups:\n  - key: tags.Role\n    prefix: role\n",
  azure_rm: "include_vm_resource_groups:\n  - production\n",
  gcp_compute: "projects:\n  - my-project\nzones:\n  - europe-west1-b\n",
  vmware_vm_inventory: "hostnames:\n  - config.name\n",
};

const YamlCodeWindow = dynamic(() => import("@/components/ui/inputs/YamlCodeWindow"), {
  ssr: false,
  loading: () => <Skeleton height={200} radius="md" />,
});

const defaultTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

/** The form's first values: the saved source, or an AWS source on this browser's timezone. */
function sourceStart(source: InventorySource | null) {
  return {
    plugin: source?.plugin ?? ("aws_ec2" as InventoryPlugin),
    config: source?.config ?? "",
    credential: source?.credential ?? null,
    hostCredential: source?.host_credential ?? null,
    network: source?.connected_network ?? null,
    cron: source?.cron ?? "",
    timezone: source?.timezone ?? defaultTimezone(),
    enabled: source?.enabled ?? true,
  };
}

export default function InventorySourcePanel({
  namespace,
  inventory,
  source,
  credentials,
  networks,
  syncedHosts,
  syncedTotal,
}: {
  namespace: string;
  inventory: string;
  source: InventorySource | null;
  credentials: { name: string; type: CredentialType }[];
  /** WireGuard / OpenVPN networks a sync can go through */
  networks?: string[];
  syncedHosts: SyncedHost[];
  syncedTotal: number;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [start] = useState(() => sourceStart(source));
  const [plugin, setPlugin] = useState<InventoryPlugin>(start.plugin);
  // YamlCodeWindow edits a Mantine form field.
  const form = useForm({ initialValues: { config: start.config } });
  const [yamlError, setYamlError] = useState<string | null>(null);
  const [credential, setCredential] = useState<string | null>(start.credential);
  const [hostCredential, setHostCredential] = useState<string | null>(start.hostCredential);
  const [network, setNetwork] = useState<string | null>(start.network);
  const [cron, setCron] = useState(start.cron);
  const [timezone, setTimezone] = useState(start.timezone);
  const [enabled, setEnabled] = useState(start.enabled);

  const wanted = PLUGINS.find((p) => p.value === plugin)?.credential;
  const cloudCredentials = credentials.filter((c) => c.type === wanted).map((c) => c.name);
  const sshCredentials = credentials.filter((c) => c.type === "server").map((c) => c.name);

  const act = async (run: () => Promise<void>) => {
    setPending(true);
    try {
      await run();
    } finally {
      setPending(false);
    }
  };

  const save = () =>
    act(async () => {
      if (!credential || yamlError) return;
      const result = await saveInventorySource(namespace, inventory, {
        plugin,
        config: form.values.config,
        credential,
        host_credential: hostCredential,
        connected_network: network,
        cron: cron.trim(),
        timezone: timezone.trim() || "UTC",
        enabled,
      });
      if (notifyActionResult(result, {
          successTitle: "Cloud source saved",
          successMessage: "Syncs use it from now on.",
          errorTitle: "Source not saved",
        })) {
        router.refresh();
      }
    });

  const sync = () =>
    act(async () => {
      const result = await syncInventorySource(namespace, inventory);
      if (notifyActionResult(result, {
          successTitle: "Sync started",
          successMessage: "Hosts update when the sync run finishes.",
          errorTitle: "Sync not started",
        })) {
        router.refresh();
      }
    });

  const remove = () =>
    act(async () => {
      const result = await deleteInventorySource(namespace, inventory);
      if (notifyActionResult(result, {
          successTitle: "Cloud source removed",
          successMessage: "Its synced hosts are gone from this inventory.",
          errorTitle: "Source not removed",
        })) {
        router.refresh();
      }
    });

  return (
    <Stack gap="sm">
      {source && <SourceStatus namespace={namespace} source={source} />}

      <Group grow align="flex-start" wrap="wrap">
        <Select
          label="Plugin"
          data={PLUGINS.map(({ value, label }) => ({ value, label }))}
          value={plugin}
          onChange={(value) => {
            if (!value) return;
            setPlugin(value as InventoryPlugin);
            setCredential(null);
          }}
          allowDeselect={false}
        />
        <Select
          label="Cloud credential"
          placeholder={
            cloudCredentials.length ? "Pick one" : "Create a matching cloud credential first"
          }
          data={cloudCredentials}
          value={credential}
          onChange={setCredential}
          required
        />
        <Select
          label="SSH credential for synced hosts"
          placeholder="None"
          data={sshCredentials}
          value={hostCredential}
          onChange={setHostCredential}
          clearable
        />
      </Group>

      {networks && (
      <Select
        label="Through a connected network"
        description="For an account reachable only on a private network, like an on-site vCenter. WireGuard and OpenVPN only."
        placeholder={networks.length ? "None: over the internet" : "No WireGuard or OpenVPN network"}
        data={networks}
        value={network}
        onChange={setNetwork}
        clearable
        disabled={!networks.length && !network}
      />
      )}

      <YamlCodeWindow
        form={form}
        field="config"
        title="Plugin options (without the plugin: line)"
        placeholder={EXAMPLES[plugin]}
        yamlError={yamlError}
        setYamlError={setYamlError}
        compact
      />

      <Group grow align="flex-end" wrap="wrap">
        <TextInput
          label="Sync schedule (cron)"
          placeholder="0 * * * *  (empty: sync by hand)"
          value={cron}
          onChange={(event) => setCron(event.currentTarget.value)}
        />
        <TextInput
          label="Timezone"
          value={timezone}
          onChange={(event) => setTimezone(event.currentTarget.value)}
        />
        <Switch
          label="Scheduled syncs on"
          checked={enabled}
          onChange={(event) => setEnabled(event.currentTarget.checked)}
        />
      </Group>

      <Group justify="flex-end" gap="xs">
        {source && (
          <Button
            variant="subtle"
            color="red"
            leftSection={<HiOutlineTrash size={14} />}
            onClick={remove}
            disabled={pending}
          >
            Remove
          </Button>
        )}
        {source && (
          <Button
            variant="light"
            leftSection={<HiOutlineRefresh size={14} />}
            onClick={sync}
            loading={pending}
          >
            Sync now
          </Button>
        )}
        <Button onClick={save} loading={pending} disabled={!credential || !!yamlError}>
          {source ? "Save" : "Add cloud source"}
        </Button>
      </Group>

      {syncedHosts.length > 0 && <SyncedHostsTable hosts={syncedHosts} total={syncedTotal} />}
    </Stack>
  );
}
