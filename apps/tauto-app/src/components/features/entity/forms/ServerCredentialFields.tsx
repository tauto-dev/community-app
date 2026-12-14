"use client";

import { Box, PasswordInput, Stack, TextInput, Textarea } from "@mantine/core";
import { HiOutlineKey, HiOutlineLockClosed, HiOutlineUser } from "react-icons/hi";
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from "@/lib/validation/field-limits";

export default function ServerCredentialFields({ form, isVisible, maskedValue }: { form: any; isVisible: boolean; maskedValue: string }) {
  return (
    <Box
      style={{
        gridArea: '1 / 1',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateX(0)' : 'translateX(-8px)',
        pointerEvents: isVisible ? 'auto' : 'none',
        visibility: isVisible ? 'visible' : 'hidden',
        transition: 'opacity 250ms cubic-bezier(0.4, 0, 0.2, 1), transform 250ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <Stack gap="sm">
        <TextInput
          name={isVisible ? "username" : "server_username_disabled"}
          label="Username"
          placeholder="SSH username (e.g., root, admin)"
          leftSection={<HiOutlineUser size={16} />}
          {...form.getInputProps("username")}
          maxLength={FIELD_LIMITS.CREDENTIAL_USERNAME}
          description={charCount(form.values.username, FIELD_LIMITS.CREDENTIAL_USERNAME)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ description: "text-right" }}
        />
        <PasswordInput
          name={isVisible ? "password" : "server_password_disabled"}
          label="Password"
          placeholder="SSH password"
          leftSection={<HiOutlineLockClosed size={16} />}
          autoComplete="new-password"
          visibilityToggleButtonProps={
            form.values.password === maskedValue ? { style: { display: 'none' } } : undefined
          }
          {...form.getInputProps("password")}
          maxLength={FIELD_LIMITS.CREDENTIAL_PASSWORD}
          description={charCount(form.values.password, FIELD_LIMITS.CREDENTIAL_PASSWORD)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ description: "text-right" }}
        />
        <PasswordInput
          name={isVisible ? "root_password" : "root_password_disabled"}
          label="Root/Sudo Password"
          placeholder="Privilege escalation password"
          leftSection={<HiOutlineLockClosed size={16} />}
          autoComplete="new-password"
          visibilityToggleButtonProps={
            form.values.root_password === maskedValue ? { style: { display: 'none' } } : undefined
          }
          {...form.getInputProps("root_password")}
          maxLength={FIELD_LIMITS.CREDENTIAL_ROOT_PASSWORD}
          description={charCount(form.values.root_password, FIELD_LIMITS.CREDENTIAL_ROOT_PASSWORD)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ description: "text-right" }}
        />
        <Textarea
          name={isVisible ? "key" : "key_disabled"}
          label="SSH Private Key"
          placeholder={`Your RSA/ED25519 private key`}
          leftSection={<HiOutlineKey size={16} />}
          autosize
          minRows={3}
          maxRows={6}
          {...form.getInputProps("key")}
          maxLength={FIELD_LIMITS.CREDENTIAL_KEY}
          description={charCount(form.values.key, FIELD_LIMITS.CREDENTIAL_KEY)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ description: "text-right" }}
          styles={{
            input: { fontFamily: 'monospace', fontSize: 'var(--text-xs)' },
            section: { alignItems: 'flex-start', paddingTop: 10 },
          }}
        />
      </Stack>
    </Box>
  );
}
