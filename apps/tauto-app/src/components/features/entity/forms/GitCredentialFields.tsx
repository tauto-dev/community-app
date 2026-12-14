"use client";

import { Box, PasswordInput, Stack, TextInput } from "@mantine/core";
import { HiOutlineKey, HiOutlineUser } from "react-icons/hi";
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from "@/lib/validation/field-limits";

export default function GitCredentialFields({ form, isVisible, isGit, maskedValue }: { form: any; isVisible: boolean; isGit: boolean; maskedValue: string }) {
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
          name={isGit ? "username" : "git_username_disabled"}
          label="Username"
          placeholder="Git username or email"
          leftSection={<HiOutlineUser size={16} />}
          {...form.getInputProps("username")}
          maxLength={FIELD_LIMITS.CREDENTIAL_USERNAME}
          description={charCount(form.values.username, FIELD_LIMITS.CREDENTIAL_USERNAME)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ description: "text-right" }}
        />
        <PasswordInput
          name={isGit ? "token" : "token_disabled"}
          label="Personal Access Token"
          placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
          leftSection={<HiOutlineKey size={16} />}
          autoComplete="new-password"
          visibilityToggleButtonProps={
            form.values.token === maskedValue ? { style: { display: 'none' } } : undefined
          }
          {...form.getInputProps("token")}
          maxLength={FIELD_LIMITS.CREDENTIAL_TOKEN}
          description={charCount(form.values.token, FIELD_LIMITS.CREDENTIAL_TOKEN)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ description: "text-right" }}
          styles={{ input: { fontFamily: 'monospace' } }}
        />
      </Stack>
    </Box>
  );
}
