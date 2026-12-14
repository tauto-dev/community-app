'use client';

import { Text, Stack, Group, SegmentedControl, ThemeIcon, Select, MultiSelect, Divider } from '@mantine/core';
import { HiOutlineLockClosed, HiOutlineShieldCheck } from 'react-icons/hi';
import { HiOutlineServerStack } from 'react-icons/hi2';
import type { UseFormReturnType } from '@mantine/form';
import type { ConnectedNetwork } from '@/types';
import { FormSection } from '@/components/ui/forms/FormSection';

// Stable default: a fresh [] each render would defeat memoised children.
const NONE: never[] = [];

export function PlayInfrastructureSection({
  form,
  connectedNetworks,
  runners = NONE,
  vaultCredentials = NONE,
}: {
  form: UseFormReturnType<any>;
  connectedNetworks?: ConnectedNetwork[];
  /** External runner names the play can pin */
  runners?: string[];
  /** Vault credential names (type "vault") */
  vaultCredentials?: string[];
}) {
  return (
    <FormSection
      title="Infrastructure"
      icon={
        <ThemeIcon variant="gradient" gradient={{ from: "teal", to: "cyan", deg: 135 }} size="sm" radius="xl">
          <HiOutlineServerStack size={13} />
        </ThemeIcon>
      }
      gradient="bg-gradient-to-br from-teal-50/70 to-cyan-50/40 dark:from-teal-950/25 dark:to-cyan-950/15"
      className="border-teal-200/60 dark:border-teal-800/40"
      p="lg"
      radius="lg"
    >
      <Stack gap="lg">
        <Stack gap="xs">
          <Text size="sm" fw={500}>Run on</Text>
          <SegmentedControl
            value={form.values.run_on}
            onChange={(value) => form.setFieldValue("run_on", value as "auto" | "customer" | "tauto")}
            data={[
              { label: "Auto", value: "auto" },
              { label: "External runner", value: "customer" },
              { label: "Managed cluster", value: "tauto" },
            ]}
            fullWidth
          />
          <Text size="xs" c="dimmed" className="[text-wrap:pretty]">
            {form.values.run_on === "auto" && "The least busy enabled external runner (flat fee per run); the managed cluster (billed per second) while no runner is enabled."}
            {form.values.run_on === "customer" && "Always an external runner — the one picked below, or the least busy enabled one. Flat fee per run. The run fails if none is usable."}
            {form.values.run_on === "tauto" && "Always the Tauto managed cluster, billed per second of playbook execution, even when external runners are enabled."}
          </Text>
          {form.values.run_on === "customer" && (
            <Select
              label="Runner"
              placeholder="Any available (least busy)"
              description="Pin this play to one runner, or leave empty to let Tauto pick."
              clearable
              data={runners}
              nothingFoundMessage="No runners — add one in Workspace → Infrastructure"
              value={form.values.runner || null}
              onChange={(value) => form.setFieldValue("runner", value ?? "")}
            />
          )}
        </Stack>

        {connectedNetworks && (
          <>
        <Divider />

        <Stack gap="xs">
          <Group gap={8} align="center" wrap="nowrap">
            <ThemeIcon variant="light" color="teal" size="sm" radius="md">
              <HiOutlineShieldCheck size={14} />
            </ThemeIcon>
            <Text size="sm" fw={500}>Connected Network (VPN)</Text>
          </Group>
          {connectedNetworks && connectedNetworks.length > 0 ? (
            <Select
              placeholder="None — hosts must be publicly reachable"
              description="Attach a VPN sidecar so this run can reach hosts on a private network (e.g. Tailscale, WireGuard)."
              clearable
              data={connectedNetworks.map((cn: ConnectedNetwork) => ({
                value: cn.name,
                label: `${cn.name} (${cn.type})`,
              }))}
              {...form.getInputProps("connected_network")}
            />
          ) : (
            <Group
              gap={8}
              align="flex-start"
              wrap="nowrap"
              className="rounded-md border border-line bg-surface-2 px-3 py-2"
            >
              <HiOutlineShieldCheck size={15} className="mt-0.5 shrink-0 text-content-muted" />
              <Text size="xs" c="dimmed" className="[text-wrap:pretty]">
                No connected networks yet. Create one under <Text span fw={600} c="dimmed">Connected Networks</Text> to let this run reach hosts on a private network. Without it, hosts must be publicly reachable.
              </Text>
            </Group>
          )}
        </Stack>

          </>
        )}

        <Divider />

        <Stack gap="xs">
          <Group gap={8} align="center" wrap="nowrap">
            <ThemeIcon variant="light" color="grape" size="sm" radius="md">
              <HiOutlineLockClosed size={14} />
            </ThemeIcon>
            <Text size="sm" fw={500}>Ansible Vault</Text>
          </Group>
          <MultiSelect
            aria-label="Vault credentials"
            placeholder={
              form.values.vault_credentials.length
                ? undefined
                : vaultCredentials.length
                  ? "None"
                  : "No vault credentials yet"
            }
            description="Decrypts vault-encrypted vars and files in the project. Create them under Credentials (type Vault); several need a different vault ID each."
            clearable
            searchable
            disabled={!vaultCredentials.length && !form.values.vault_credentials.length}
            data={vaultCredentials}
            {...form.getInputProps("vault_credentials")}
          />
        </Stack>
      </Stack>
    </FormSection>
  );
}
