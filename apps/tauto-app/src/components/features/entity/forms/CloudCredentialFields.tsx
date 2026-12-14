"use client";

import { Box, PasswordInput, Select, Stack, TextInput } from "@mantine/core";
import { HiOutlineCloud, HiOutlineKey, HiOutlineUser } from "react-icons/hi";
import { CLOUD_TYPES, CloudType, CLOUD_LABELS, SECRET_STORE_TYPES } from "./cloudTypes";
import {
  AwsSecretsManagerFields,
  AzureFields,
  GcpFields,
  VaultConnectionFields,
  VaultMountFields,
  VmwareFields,
  type ProviderFieldProps,
} from "./cloudProviderFields";

// Which columns each provider uses; mirrors api/tenant/services/cloud_credentials.py.
const USERNAME_LABEL: Partial<Record<CloudType, string>> = {
  aws: "Access key ID",
  azure: "Client ID",
  vmware: "User",
  hashicorp_vault: "AppRole role ID",
  aws_secrets_manager: "Access key ID",
};
const PASSWORD_LABEL: Partial<Record<CloudType, string>> = {
  aws: "Secret access key",
  azure: "Client secret",
  vmware: "Password",
  hashicorp_vault: "AppRole secret ID",
  aws_secrets_manager: "Secret access key",
};

/** The fields a provider adds after its credentials. */
const PROVIDER_EXTRA_FIELDS: Partial<Record<CloudType, (props: ProviderFieldProps) => React.ReactNode>> = {
  azure: AzureFields,
  hashicorp_vault: VaultMountFields,
  aws_secrets_manager: AwsSecretsManagerFields,
  gcp: GcpFields,
  vmware: VmwareFields,
};

const SLIDE = {
  gridArea: "1 / 1",
  transition: "opacity 250ms cubic-bezier(0.4, 0, 0.2, 1), transform 250ms cubic-bezier(0.4, 0, 0.2, 1)",
} as const;
const SHOWN = { ...SLIDE, opacity: 1, transform: "translateX(0)", pointerEvents: "auto", visibility: "visible" } as const;
const HIDDEN = { ...SLIDE, opacity: 0, transform: "translateX(8px)", pointerEvents: "none", visibility: "hidden" } as const;

/**
 * Cloud account for a dynamic inventory source. Inputs of a hidden provider
 * (or of the whole block when another kind is selected) are renamed
 * `*_disabled` so they never submit, as the other kinds do.
 */
export default function CloudCredentialFields({
  form,
  provider,
  onProviderChange,
  maskedValue,
}: {
  form: any;
  provider: CloudType | null;
  onProviderChange: (value: CloudType) => void;
  maskedValue: string;
}) {
  const isVisible = provider !== null;
  const named = (field: string) => (isVisible ? field : `cloud_${field}_disabled`);
  const hideEye = (field: string) =>
    form.values[field] === maskedValue ? { style: { display: "none" } } : undefined;
  const fieldProps = { form, named, hideEye };
  const Extra = provider ? PROVIDER_EXTRA_FIELDS[provider] : undefined;

  return (
    <Box
      style={isVisible ? SHOWN : HIDDEN}
    >
      <Stack gap="sm">
        <Select
          label="Provider"
          description={
            provider && SECRET_STORE_TYPES.includes(provider)
              ? "Other credentials can read their secrets from it when a run starts."
              : "Inventory sources use it to list this account's machines."
          }
          leftSection={<HiOutlineCloud size={16} />}
          data={CLOUD_TYPES.map((value) => ({ value, label: CLOUD_LABELS[value] }))}
          value={provider}
          onChange={(value) => value && onProviderChange(value as CloudType)}
          allowDeselect={false}
        />
        {provider === "hashicorp_vault" && <VaultConnectionFields {...fieldProps} />}
        {provider && USERNAME_LABEL[provider] && (
          <TextInput
            name={named("username")}
            label={USERNAME_LABEL[provider]}
            leftSection={<HiOutlineUser size={16} />}
            required={provider !== "hashicorp_vault"}
            {...form.getInputProps("username")}
            maxLength={64}
          />
        )}
        {provider && PASSWORD_LABEL[provider] && (
          <PasswordInput
            name={named("password")}
            label={PASSWORD_LABEL[provider]}
            leftSection={<HiOutlineKey size={16} />}
            autoComplete="new-password"
            visibilityToggleButtonProps={hideEye("password")}
            {...form.getInputProps("password")}
            maxLength={127}
          />
        )}
        {Extra && <Extra {...fieldProps} />}
      </Stack>
    </Box>
  );
}
