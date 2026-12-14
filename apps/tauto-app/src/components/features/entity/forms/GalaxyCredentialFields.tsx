"use client";

import { Box, PasswordInput, Stack, TextInput } from "@mantine/core";
import { HiOutlineGlobeAlt, HiOutlineKey } from "react-icons/hi";

/**
 * Galaxy / Private Automation Hub server: its URL and API token (plus the SSO
 * token URL for Red Hat's hosted Automation Hub). A project
 * using it installs its requirements.yml from there instead of public Galaxy.
 */
export default function GalaxyCredentialFields({ form, isVisible, maskedValue }: { form: any; isVisible: boolean; maskedValue: string }) {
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
          name={isVisible ? "url" : "galaxy_url_disabled"}
          label="Server URL"
          placeholder="https://hub.example.com/api/galaxy/content/published/"
          description="Your Automation Hub or Galaxy server. The run pod must be able to reach it."
          leftSection={<HiOutlineGlobeAlt size={16} />}
          required={isVisible}
          {...form.getInputProps("url")}
          maxLength={512}
        />
        <PasswordInput
          name={isVisible ? "token" : "galaxy_token_disabled"}
          label="API token"
          placeholder="Leave empty for a server without sign-in"
          leftSection={<HiOutlineKey size={16} />}
          autoComplete="new-password"
          visibilityToggleButtonProps={
            form.values.token === maskedValue ? { style: { display: 'none' } } : undefined
          }
          {...form.getInputProps("token")}
          maxLength={319}
          styles={{ input: { fontFamily: 'monospace' } }}
        />
        <TextInput
          name={isVisible ? "auth_url" : "galaxy_auth_url_disabled"}
          label="SSO token URL"
          placeholder="https://sso.redhat.com/auth/realms/redhat-external/protocol/openid-connect/token"
          description="Only for Red Hat's hosted Automation Hub (console.redhat.com). Leave empty for a private hub or Galaxy."
          leftSection={<HiOutlineGlobeAlt size={16} />}
          {...form.getInputProps("auth_url")}
          maxLength={512}
        />
      </Stack>
    </Box>
  );
}
