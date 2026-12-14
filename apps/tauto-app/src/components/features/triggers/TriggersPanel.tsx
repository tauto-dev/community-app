"use client";

import { LocalTime } from "@/components/ui/data-display/LocalTime";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Code,
  CopyButton,
  Group,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import { HiOutlineKey, HiOutlineTrash } from "react-icons/hi";
import {
  createWebhook,
  deleteWebhook,
  disableCallback,
  enableCallback,
  rotateWebhookSecret,
} from "@/server/actions/webhook.actions";
import { notifyActionResult } from "@/lib/notifications";
import type { Webhook } from "@/types";

type Provider = "github" | "gitlab" | "bitbucket" | "generic";

const PROVIDERS: { value: Provider; label: string }[] = [
  { value: "github", label: "GitHub" },
  { value: "gitlab", label: "GitLab" },
  { value: "bitbucket", label: "Bitbucket" },
  { value: "generic", label: "Other (generic)" },
];

/** What the sender needs besides the URL, shown once with the secret. */
function senderRows(provider: Provider, secret: string): [string, string][] {
  if (provider === "gitlab") return [["Secret token", secret]];
  if (provider !== "generic") return [["Secret", secret]];
  return [
    ["Secret", secret],
    ["Header", "X-Tauto-Signature: sha256=<HMAC-SHA256 of the body>  or  X-Tauto-Token: <secret>"],
    ["Body", '{"branch": "main", "commit": "<sha>", "repository": "<git URL>"}'],
  ];
}

/** A value shown once (a secret or a key), with a copy button. */
function ShownOnce({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <Alert color="yellow" variant="light" title={title}>
      <Stack gap={6}>
        {rows.map(([label, value]) => (
          <Group key={label} gap="xs" wrap="nowrap">
            <Text size="sm" w={110}>{label}</Text>
            <Code style={{ wordBreak: "break-all" }}>{value}</Code>
            <CopyButton value={value}>
              {({ copied, copy }) => (
                <Button size="compact-xs" variant="subtle" onClick={copy}>
                  {copied ? "Copied" : "Copy"}
                </Button>
              )}
            </CopyButton>
          </Group>
        ))}
        <Text size="xs" c="dimmed">Tauto doesn&apos;t show it again. Rotate it if it is lost.</Text>
      </Stack>
    </Alert>
  );
}

/**
 * What starts a play or a workflow besides a person: push webhooks (GitHub,
 * GitLab, Bitbucket or any sender), and (plays only) the provisioning callback
 * a new machine calls.
 */
export default function TriggersPanel({
  namespace,
  target,
  webhooks,
  callbackEnabled,
}: {
  namespace: string;
  target: { play?: string; workflow?: string };
  webhooks: Webhook[];
  /** Plays only: whether the callback is on */
  callbackEnabled?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [name, setName] = useState("");
  const [provider, setProvider] = useState<Provider>("github");
  const [branch, setBranch] = useState("main");
  const [shown, setShown] = useState<{ title: string; rows: [string, string][] } | null>(null);

  const act = async <T,>(
    request: () => Promise<{ success: boolean; data?: T; error?: string }>,
    title: string,
    message: string,
    onData?: (data: T) => void
  ) => {
    setPending(true);
    try {
      const result = await request();
      if (notifyActionResult(result as never, { successTitle: title, successMessage: message, errorTitle: "Not done" })) {
        if (result.data !== undefined && onData) onData(result.data);
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  };

  const add = () =>
    act(
      () =>
        createWebhook(namespace, {
          name: name.trim(),
          provider,
          branch: branch.trim() || "*",
          enabled: true,
          play: target.play ?? null,
          workflow: target.workflow ?? null,
        }),
      "Webhook added",
      "Paste its URL and secret in the repository's webhook settings.",
      (data) => {
        setShown({
          title: `Webhook ${name.trim()}`,
          rows: [["Payload URL", data.url], ...senderRows(provider, data.secret)],
        });
        setName("");
      }
    );

  const curl = (url: string, key: string) =>
    `curl -s -X POST --data-urlencode host_config_key=${key} ${url}`;

  return (
    <Stack gap="sm">
      {shown && <ShownOnce title={shown.title} rows={shown.rows} />}

      {webhooks.length > 0 ? (
        <Table verticalSpacing="xs">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Webhook</Table.Th>
              <Table.Th>Branch</Table.Th>
              <Table.Th>Last delivery</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {webhooks.map((hook) => (
              <Table.Tr key={hook.name}>
                <Table.Td>
                  <Group gap="xs">
                    <Text size="sm" fw={500}>{hook.name}</Text>
                    <Badge size="xs" variant="light">{hook.provider}</Badge>
                    {!hook.enabled && <Badge size="xs" color="gray">off</Badge>}
                  </Group>
                  <Text size="xs" c="dimmed" style={{ wordBreak: "break-all" }}>{hook.url}</Text>
                </Table.Td>
                <Table.Td><Code>{hook.branch}</Code></Table.Td>
                <Table.Td>
                  <Text size="xs">
                    {hook.last_delivery_at ? <LocalTime value={hook.last_delivery_at} /> : "never"}
                    {hook.last_status ? ` · ${hook.last_status}` : ""}
                  </Text>
                  {hook.last_error && <Text size="xs" c="red">{hook.last_error}</Text>}
                </Table.Td>
                <Table.Td>
                  <Group gap={4} justify="flex-end" wrap="nowrap">
                    <Tooltip label="New secret">
                      <ActionIcon
                        variant="subtle"
                        aria-label={`New secret for ${hook.name}`}
                        disabled={pending}
                        onClick={() =>
                          act(
                            () => rotateWebhookSecret(namespace, hook.name),
                            "Secret rotated",
                            "The old secret no longer works.",
                            (secret: string) =>
                              setShown({ title: `Webhook ${hook.name}`, rows: [["Secret", secret]] })
                          )
                        }
                      >
                        <HiOutlineKey size={16} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip label="Delete webhook">
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        aria-label={`Delete webhook ${hook.name}`}
                        disabled={pending}
                        onClick={() =>
                          act(() => deleteWebhook(namespace, hook.name), "Webhook deleted", hook.name)
                        }
                      >
                        <HiOutlineTrash size={16} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      ) : (
        <Text size="sm" c="dimmed">No webhooks. A push to the repository won&apos;t start anything.</Text>
      )}

      <Group align="flex-end" gap="sm" wrap="wrap">
        <TextInput label="Name" placeholder="github-main" value={name} onChange={(e) => setName(e.currentTarget.value)} maxLength={64} />
        <Select
          label="Provider"
          data={PROVIDERS}
          value={provider}
          onChange={(value) => value && setProvider(value as Provider)}
          allowDeselect={false}
          w={170}
        />
        <TextInput
          label="Branch"
          description="A pattern: main, release/*, *. A push runs its own commit."
          value={branch}
          onChange={(e) => setBranch(e.currentTarget.value)}
          maxLength={255}
        />
        <Button onClick={add} loading={pending} disabled={!name.trim()}>
          Add webhook
        </Button>
      </Group>

      {target.play && (
        <Stack gap="xs" mt="sm">
          <Text fw={600} size="sm">Provisioning callback</Text>
          <Text size="xs" c="dimmed">
            A host of the play&apos;s inventory calls this URL with the key to get its own run,
            limited to itself. The address it calls from must be the host&apos;s address, or the
            address its DNS name resolves to.
          </Text>
          <Group gap="xs">
            <Button
              size="xs"
              variant="light"
              loading={pending}
              onClick={() =>
                act(
                  () => enableCallback(namespace, target.play!),
                  callbackEnabled ? "New key made" : "Callback on",
                  callbackEnabled ? "The old key no longer works." : "Hosts can call it now.",
                  (data: { url: string; host_config_key: string }) =>
                    setShown({
                      title: "Provisioning callback",
                      rows: [
                        ["URL", data.url],
                        ["Host key", data.host_config_key],
                        ["From the host", curl(data.url, data.host_config_key)],
                      ],
                    })
                )
              }
            >
              {callbackEnabled ? "New key" : "Turn on"}
            </Button>
            {callbackEnabled && (
              <Button
                size="xs"
                variant="subtle"
                color="red"
                disabled={pending}
                onClick={() =>
                  act(() => disableCallback(namespace, target.play!), "Callback off", "The key no longer works.")
                }
              >
                Turn off
              </Button>
            )}
          </Group>
        </Stack>
      )}
    </Stack>
  );
}
