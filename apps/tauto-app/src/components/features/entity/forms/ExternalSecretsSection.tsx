"use client";

import { useState } from "react";
import { useListKeys } from "@/hooks/useListKeys";
import { ActionIcon, Button, Group, Paper, Select, Stack, Text, TextInput } from "@mantine/core";
import { HiOutlinePlus, HiOutlineTrash } from "react-icons/hi";

export interface InputSource {
  field: string;
  source: string | null;
  path: string;
  key: string;
  version: string;
}

/** Secret fields per credential type; mirrors _secret_fields in api/tenant/services/credential_service.py. */
const SECRET_FIELDS: Record<string, { value: string; label: string }[]> = {
  server: [
    { value: "password", label: "Password" },
    { value: "root_password", label: "Become password" },
    { value: "key", label: "Private key" },
  ],
  git: [{ value: "token", label: "Token" }],
  vault: [{ value: "password", label: "Vault password" }],
  galaxy: [{ value: "token", label: "Token" }],
  aws: [{ value: "password", label: "Secret access key" }],
  azure: [{ value: "password", label: "Client secret" }],
  gcp: [{ value: "key", label: "Service account key" }],
  vmware: [{ value: "password", label: "Password" }],
};

/**
 * Secret fields read from a secret store (Vault / OpenBao, AWS Secrets
 * Manager) when a run starts, instead of being stored in Tauto. The value
 * typed in the field above is then ignored.
 */
export default function ExternalSecretsSection({
  credentialType,
  stores,
  initial,
  send,
}: {
  credentialType: string;
  stores: string[];
  initial: InputSource[];
  /** Whether the form submits the list (an update without it keeps the saved one). */
  send: boolean;
}) {
  const [rows, setRows] = useState<InputSource[]>(initial);
  const rowKeys = useListKeys(rows.length);
  const fields = SECRET_FIELDS[credentialType] ?? [];
  const update = (index: number, patch: Partial<InputSource>) =>
    setRows(rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  const valid = rows.filter((r) => fields.some((f) => f.value === r.field));

  if (!fields.length) return null;
  return (
    <Stack gap="xs">
      {(send || rows.length > 0) && (
        <input type="hidden" name="input_sources" value={JSON.stringify(valid)} />
      )}
      <Group justify="space-between">
        <div>
          <Text size="sm" fw={500}>From a secret store</Text>
          <Text size="xs" c="dimmed">
            Read a secret field from Vault or AWS Secrets Manager each time a run starts.
          </Text>
        </div>
        <Button
          size="xs"
          variant="light"
          leftSection={<HiOutlinePlus size={14} />}
          disabled={!stores.length || rows.length >= fields.length}
          onClick={() => {
            rowKeys.add();
            setRows([
              ...rows,
              {
                field: fields.find((f) => !rows.some((r) => r.field === f.value))?.value ?? "",
                source: stores[0] ?? null,
                path: "",
                key: "",
                version: "",
              },
            ]);
          }}
        >
          Field
        </Button>
      </Group>
      {!stores.length && (
        <Text size="xs" c="dimmed">Create a secret store credential first (Cloud → Vault or AWS Secrets Manager).</Text>
      )}
      {rows.map((row, index) => (
        <Paper key={rowKeys.keys[index]} withBorder radius="md" p="xs">
          <Group align="flex-end" wrap="wrap" gap="xs">
            <Select
              label="Field"
              data={fields}
              value={row.field}
              onChange={(value) => value && update(index, { field: value })}
              allowDeselect={false}
              w={170}
            />
            <Select
              label="Store"
              data={stores}
              value={row.source}
              onChange={(value) => update(index, { source: value })}
              allowDeselect={false}
              w={170}
            />
            <TextInput
              label="Path"
              placeholder="myapp/db"
              required
              value={row.path}
              onChange={(e) => update(index, { path: e.currentTarget.value })}
              maxLength={512}
            />
            <TextInput
              label="Key"
              placeholder="password"
              value={row.key}
              onChange={(e) => update(index, { key: e.currentTarget.value })}
              maxLength={255}
              w={130}
            />
            <TextInput
              label="Version"
              placeholder="latest"
              value={row.version}
              onChange={(e) => update(index, { version: e.currentTarget.value })}
              maxLength={64}
              w={100}
            />
            <ActionIcon
              variant="subtle"
              color="red"
              mb={4}
              aria-label={`Stop reading ${row.field} from a store`}
              onClick={() => {
                rowKeys.remove(index);
                setRows(rows.filter((_, i) => i !== index));
              }}
            >
              <HiOutlineTrash size={16} />
            </ActionIcon>
          </Group>
        </Paper>
      ))}
    </Stack>
  );
}
