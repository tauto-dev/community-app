"use client";

import { Box, PasswordInput, Stack, TextInput } from "@mantine/core";
import { HiOutlineKey, HiOutlineUser } from "react-icons/hi";
import { FIELD_LIMITS } from "@/lib/validation/field-limits";

/** ansible-vault credential: optional vault ID (stored as username) + password. */
export default function VaultCredentialFields({ form, isVisible, maskedValue }: { form: any; isVisible: boolean; maskedValue: string }) {
  return (
    <Box
      style={{
        gridArea: '1 / 1',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateX(0)' : 'translateX(8px)',
        pointerEvents: isVisible ? 'auto' : 'none',
        visibility: isVisible ? 'visible' : 'hidden',
        transition: 'opacity 250ms cubic-bezier(0.4, 0, 0.2, 1), transform 250ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <Stack gap="sm">
        <TextInput
          name={isVisible ? "username" : "vault_id_disabled"}
          label="Vault ID"
          placeholder="Optional, e.g. prod"
          description="Only for files encrypted with --vault-id. Leave empty otherwise."
          leftSection={<HiOutlineUser size={16} />}
          {...form.getInputProps("username")}
          maxLength={FIELD_LIMITS.CREDENTIAL_USERNAME}
        />
        <PasswordInput
          name={isVisible ? "password" : "vault_password_disabled"}
          label="Vault password"
          placeholder="Password used with ansible-vault"
          leftSection={<HiOutlineKey size={16} />}
          autoComplete="new-password"
          visibilityToggleButtonProps={
            form.values.password === maskedValue ? { style: { display: 'none' } } : undefined
          }
          {...form.getInputProps("password")}
          maxLength={256}
        />
      </Stack>
    </Box>
  );
}
