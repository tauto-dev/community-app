"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import Link from "next/link";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Group,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {
  HiOutlineArrowLeft,
  HiOutlineInbox,
  HiOutlineKey,
  HiOutlineLockClosed,
  HiOutlineShieldCheck,
  HiOutlineBell,
  HiOutlineColorSwatch,
  HiOutlineSparkles,
} from "react-icons/hi";
import { SectionNavPage } from "@/components/ui/layout";
import { CollapsibleSection } from "@/components/features/namespace/workspace/components/CollapsibleSection";
import SessionStatusSection from "@/components/features/session/SessionStatusSection";
import DeleteAccountButton from "@/components/ui/buttons/DeleteAccountButton";
import { McpSetupSection } from "@/components/features/mcp/McpSetupSection";
import LogoutButton from "@/components/ui/buttons/LogoutButton";
import ChangePasswordForm from "@/components/features/account/ChangePasswordForm";
import SetPasswordForm from "@/components/features/account/SetPasswordForm";
import ChangeEmailForm from "@/components/features/account/ChangeEmailForm";
import { InstanceSsoHint } from "@/components/features/account/InstanceSsoHint";
import { AppearanceSection } from "@/components/features/account/AppearanceSection";
import { NotificationsSection } from "@/components/features/account/NotificationsSection";
import { ACCOUNT_SECTIONS, type AccountPageClientProps } from "./accountSections";
import { ROUTES } from "@/config/constants";

// Lazy-load: QR code is a data URL, no SSR value (bundle-dynamic-imports)
const TwoFactorSection = dynamic(
  () => import("@/components/features/account/TwoFactorSection").then((m) => ({ default: m.TwoFactorSection })),
  { ssr: false }
);



const NO_RUN_NOTIFICATIONS: NonNullable<AccountPageClientProps["savedRunNotifications"]> = [];

export default function AccountPageClient({
  username,
  initial,
  tokensContent,
  sessionStatus,
  hasLocalPassword = true,
  community = false,
  instanceSsoHint = false,
  savedAccent = null,
  savedRunNotifications = NO_RUN_NOTIFICATIONS,
  twoFactorStatus,
  mcpUrl,
  openSection,
}: AccountPageClientProps) {
  const hasSSOSessions = sessionStatus.ssoSessions.length > 0;

  // Deep link (?section=mcp from the dashboard MCP hint): bring the opened section into view.
  useEffect(() => {
    if (openSection) document.getElementById(`section-${openSection}`)?.scrollIntoView({ block: "start" });
  }, [openSection]);

  return (
    <SectionNavPage
      // Community sends no email, so the run-email preferences have nothing to drive.
      sections={community ? ACCOUNT_SECTIONS.filter((s) => s.id !== "section-notifications") : ACCOUNT_SECTIONS}
    >
          <Group>
            <Button
              component={Link}
              href={ROUTES.CORE}
              variant="subtle"
              color="gray"
              size="sm"
              leftSection={<HiOutlineArrowLeft size={15} />}
              px={0}
            >
              Back to workspace
            </Button>
          </Group>

          <Paper id="section-profile" withBorder radius="lg" p="xl" style={{ scrollMarginTop: "calc(var(--app-frame-top, 0px) + 16px)" }}>
            <Stack gap="xl">
              <Group justify="space-between" wrap="wrap" gap="lg">
                <Group gap="lg" align="center">
                  <Avatar
                    size={56}
                    radius="xl"
                    style={{
                      background:
                        "linear-gradient(135deg, var(--mantine-color-violet-6), var(--mantine-color-indigo-5))",
                      color: "var(--text-on-gradient)",
                      fontWeight: 700,
                      fontSize: "var(--text-xl)",
                      fontFamily: "var(--font-display-loaded, var(--font-display))",
                    }}
                  >
                    {initial}
                  </Avatar>
                  <Box>
                    <Text size="xs" tt="uppercase" fw={700} c="violet" mb={6}>
                      Profile & account
                    </Text>
                    <Title
                      order={2}
                      style={{
                        fontFamily: "var(--font-display-loaded, var(--font-display))",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {username}
                    </Title>
                    <Text size="sm" c="dimmed" mt={6}>
                      Review active sessions, security controls, and API access from one place.
                    </Text>
                    <Group gap="xs" mt="sm">
                      <Badge size="xs" variant="light" color="teal" radius="sm">
                        Active session
                      </Badge>
                      {hasSSOSessions && (
                        <Badge size="xs" variant="light" color="violet" radius="sm">
                          {sessionStatus.ssoSessions.length} SSO namespace
                          {sessionStatus.ssoSessions.length > 1 ? "s" : ""}
                        </Badge>
                      )}
                    </Group>
                  </Box>
                </Group>

                <Group gap="xs">
                  <Button
                    component={Link}
                    href={ROUTES.INVITATIONS}
                    variant="default"
                    size="sm"
                    leftSection={<HiOutlineInbox size={15} />}
                  >
                    Invitations
                  </Button>
                  <LogoutButton variant="light" size="sm" />
                </Group>
              </Group>
            </Stack>
          </Paper>

          <CollapsibleSection
            id="section-appearance"
            label="Appearance"
            description="Choose your colour mode and accent colour."
            icon={HiOutlineColorSwatch}
            padding="xl"
          >
            <AppearanceSection savedAccent={savedAccent} />
          </CollapsibleSection>

          {!community && (
          <CollapsibleSection
            id="section-notifications"
            label="Notifications"
            description="Emails about the runs you start."
            icon={HiOutlineBell}
            padding="xl"
          >
            <NotificationsSection saved={savedRunNotifications} />
          </CollapsibleSection>
          )}

          <CollapsibleSection
            id="section-sessions"
            label="Sessions"
            description="Track your app session and namespace-scoped SSO access."
            icon={HiOutlineShieldCheck}
            padding="xl"
          >
            <SessionStatusSection app={sessionStatus.app} ssoSessions={sessionStatus.ssoSessions} refreshBufferMinutes={sessionStatus.refreshBufferMinutes} />
          </CollapsibleSection>

          <CollapsibleSection
            id="section-security"
            label="Security"
            description="Manage your password, email address, and account access."
            icon={HiOutlineLockClosed}
            padding="xl"
          >
            <Stack gap={0}>
              {instanceSsoHint && (
                <Box py="md">
                  <InstanceSsoHint />
                </Box>
              )}
              {/* Change / Set Password */}
              <Box py="md">
                <Stack gap="md">
                  <Box>
                    <Text fw={600} size="sm">
                      {hasLocalPassword || community ? 'Change password' : 'Set password'}
                    </Text>
                  </Box>
                  {hasLocalPassword || community ? (
                  <ChangePasswordForm hasLocalPassword={hasLocalPassword} community={community} hasTotp={twoFactorStatus?.enabled ?? false} />
                ) : (
                  <SetPasswordForm />
                )}
                </Stack>
              </Box>

              <Divider />

              {/* Change Email */}
              <Box py="md">
                <Stack gap="md">
                  <Box>
                    <Text fw={600} size="sm">Change email address</Text>
                    <Text size="xs" c="dimmed" mt={2}>
                      Update the email address associated with your account.{community ? ' You will be signed out afterwards.' : ' A code will be sent to the new address.'}
                    </Text>
                  </Box>
                  <ChangeEmailForm community={community} />
                </Stack>
              </Box>

              <Divider />

              {/* Re-authenticate */}
              <Box py="md">
                <Stack gap="sm">
                  <Box>
                    <Text fw={600} size="sm">Re-authenticate</Text>
                    <Text size="xs" c="dimmed" mt={2}>
                      Confirm your identity again before continuing with sensitive work.
                    </Text>
                  </Box>
                  <Button
                    component={Link}
                    href={ROUTES.LOGIN}
                    variant="default"
                    size="sm"
                    leftSection={<HiOutlineShieldCheck size={14} />}
                    style={{ width: 'fit-content' }}
                  >
                    Re-authenticate
                  </Button>
                </Stack>
              </Box>

              <Divider />

              {/* Two-factor authentication */}
              <Box py="md">
                <TwoFactorSection initialStatus={twoFactorStatus ?? null} />
              </Box>

              <Divider />

              {/* Danger zone */}
              <Box py="md">
                <Stack gap="sm">
                  <Box>
                    <Text fw={600} size="sm" c="red.7">Danger zone</Text>
                    <Text size="xs" c="dimmed" mt={2}>
                      Permanently delete your account and all associated data. This action cannot be undone.
                    </Text>
                  </Box>
                  <DeleteAccountButton community={community} />
                </Stack>
              </Box>
            </Stack>
          </CollapsibleSection>

          <CollapsibleSection
            id="section-mcp"
            defaultOpen={openSection === "mcp"}
            label="AI assistants"
            description="Let Claude, Cursor or Copilot find, inspect and run your playbooks over MCP."
            icon={HiOutlineSparkles}
            padding="xl"
          >
            <McpSetupSection mcpUrl={mcpUrl} />
          </CollapsibleSection>

          <CollapsibleSection
            id="section-tokens"
            defaultOpen={openSection === "tokens"}
            label="API Tokens"
            description="Create and manage programmatic access to Tauto resources."
            icon={HiOutlineKey}
            padding="xl"
          >
            <Stack gap="md">
              <Text size="sm" c="dimmed">
                Create and manage API tokens for programmatic access to Tauto resources.
              </Text>
              {tokensContent}
            </Stack>
          </CollapsibleSection>
    </SectionNavPage>
  );
}

