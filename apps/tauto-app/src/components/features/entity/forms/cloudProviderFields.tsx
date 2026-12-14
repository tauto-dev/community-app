"use client";

import { PasswordInput, Switch, Textarea, TextInput } from "@mantine/core";
import { HiOutlineKey } from "react-icons/hi";

export interface ProviderFieldProps {
  form: any;
  /** The input name, or a `*_disabled` one that never submits while the block is hidden. */
  named: (field: string) => string;
  /** Hides the eye of a secret that shows the masked placeholder. */
  hideEye: (field: string) => { style: { display: string } } | undefined;
}

/** Vault: where it is, and a token (or an AppRole below). */
export function VaultConnectionFields({ form, named, hideEye }: ProviderFieldProps) {
  return (
    <>
      <TextInput
        name={named("url")}
        label="Vault address"
        placeholder="https://vault.example.com"
        description="The API must reach it over the internet (https)."
        required
        {...form.getInputProps("url")}
        maxLength={512}
      />
      <PasswordInput
        name={named("token")}
        label="Token"
        description="Or leave it empty and use an AppRole below."
        leftSection={<HiOutlineKey size={16} />}
        autoComplete="new-password"
        visibilityToggleButtonProps={hideEye("token")}
        {...form.getInputProps("token")}
        maxLength={319}
      />
    </>
  );
}

/** Azure: the tenant, and optionally one subscription. */
export function AzureFields({ form, named, hideEye }: ProviderFieldProps) {
  return (
    <>
      <TextInput
        name={named("tenant")}
        label="Tenant ID"
        required
        {...form.getInputProps("tenant")}
        maxLength={128}
      />
      <TextInput
        name={named("subscription")}
        label="Subscription ID"
        description="Leave empty to list every subscription the client can read."
        {...form.getInputProps("subscription")}
        maxLength={128}
      />
    </>
  );
}

/** Vault: namespace and mounts. */
export function VaultMountFields({ form, named, hideEye }: ProviderFieldProps) {
  return (
    <>
      <TextInput
        name={named("namespace")}
        label="Namespace"
        description="Vault Enterprise / OpenBao namespace; empty for none."
        {...form.getInputProps("namespace")}
        maxLength={128}
      />
      <TextInput
        name={named("kv_mount")}
        label="KV v2 mount"
        placeholder="secret"
        {...form.getInputProps("kv_mount")}
        maxLength={128}
      />
      <TextInput
        name={named("auth_mount")}
        label="AppRole mount"
        placeholder="approle"
        {...form.getInputProps("auth_mount")}
        maxLength={128}
      />
    </>
  );
}

/** AWS Secrets Manager: its region. */
export function AwsSecretsManagerFields({ form, named, hideEye }: ProviderFieldProps) {
  return (
    <TextInput
      name={named("region")}
      label="Region"
      placeholder="eu-west-3"
      required
      {...form.getInputProps("region")}
      maxLength={32}
    />
  );
}

/** Google Cloud: the service account key and project. */
export function GcpFields({ form, named, hideEye }: ProviderFieldProps) {
  return (
    <>
      <Textarea
        name={named("key")}
        label="Service account key (JSON)"
        // Not a JSON sample of the key: secret scanners (trivy) match its
        // opening "type" line as a real GCP key and fail the image scan.
        placeholder="Paste the whole key file downloaded from Google Cloud"
        autosize
        minRows={4}
        maxRows={10}
        {...form.getInputProps("key")}
        styles={{ input: { fontFamily: "monospace" } }}
      />
      <TextInput
        name={named("project")}
        label="Project ID"
        description="Leave empty to use the key's own project."
        {...form.getInputProps("project")}
        maxLength={128}
      />
    </>
  );
}

/** VMware: the vCenter host and its TLS check. */
export function VmwareFields({ form, named, hideEye }: ProviderFieldProps) {
  return (
    <>
      <TextInput
        name={named("host")}
        label="vCenter host"
        placeholder="vcenter.example.com"
        description="The run pod must be able to reach it."
        required
        {...form.getInputProps("host")}
        maxLength={255}
      />
      <Switch
        label="Check the vCenter TLS certificate"
        {...form.getInputProps("validate_certs", { type: "checkbox" })}
      />
      {/* A switch sends nothing when off; the API defaults to on. */}
      <input
        type="hidden"
        name={named("validate_certs")}
        value={form.values.validate_certs ? "true" : "false"}
      />
    </>
  );
}
