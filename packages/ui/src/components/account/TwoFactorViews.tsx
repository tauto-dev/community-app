'use client';

import type { RefObject } from 'react';
import { Alert, Badge, Button, Code, Divider, Group, PinInput, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { HiOutlineShieldCheck, HiOutlineShieldExclamation } from 'react-icons/hi2';
import { HiOutlineKey } from 'react-icons/hi';
import type { TwoFactorStatus } from './types';

/** Shown once after enabling 2FA or regenerating codes. */
export function BackupCodesNotice({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  return (
    <Stack gap="md">
      <Alert color="yellow" icon={<HiOutlineKey size={18} />} title="Save your backup codes" radius="md">
        Store these in a safe place. Each code can be used once if you lose access to your
        authenticator app. They will not be shown again.
      </Alert>

      <SimpleGrid cols={2} spacing="xs">
        {codes.map((code) => (
          <Code key={code} style={{ fontFamily: 'monospace', letterSpacing: '0.1em', padding: '6px 10px' }}>
            {code}
          </Code>
        ))}
      </SimpleGrid>

      <Button variant="default" onClick={onDone}>
        I&apos;ve saved my codes
      </Button>
    </Stack>
  );
}

/** Title + explanation + "enter your 6-digit code" form. Shared by the disable
 *  and regenerate-codes views (identical shape, different copy/action). */
export function CodeConfirmForm({
  formRef,
  action,
  title,
  description,
  error,
  pending,
  submitLabel,
  submitColor,
  onCancel,
}: {
  formRef: RefObject<HTMLFormElement | null>;
  action: (formData: FormData) => void;
  title: string;
  description: string;
  error?: string | null;
  pending: boolean;
  submitLabel: string;
  submitColor?: string;
  onCancel: () => void;
}) {
  return (
    <Stack gap="md">
      <Title order={5}>{title}</Title>
      <Text size="sm" c="dimmed">{description}</Text>

      <form ref={formRef} action={action}>
        <Stack gap="sm">
          <PinInput name="code" length={6} type="number" aria-label="Current authenticator code" />
          {error && (
            <Text size="sm" c="red" aria-live="polite">{error}</Text>
          )}
          <Group>
            <Button type="submit" color={submitColor} loading={pending}>
              {submitLabel}
            </Button>
            <Button variant="default" onClick={onCancel}>
              Cancel
            </Button>
          </Group>
        </Stack>
      </form>
    </Stack>
  );
}

/** Idle view: current status line plus set-up / manage buttons. */
export function TwoFactorIdle({
  status,
  setupError,
  isStartingSetup,
  onStartSetup,
  onRegen,
  onDisable,
}: {
  status: TwoFactorStatus | null;
  setupError: string | null;
  isStartingSetup: boolean;
  onStartSetup: () => void;
  onRegen: () => void;
  onDisable: () => void;
}) {
  const enabled = status?.enabled ?? false;
  const remaining = status?.backup_codes_remaining ?? 0;

  return (
    <Stack gap="md">
      <Group justify="space-between" align="center">
        <Group gap="sm">
          {enabled ? (
            <HiOutlineShieldCheck size={20} color="var(--mantine-color-green-6)" />
          ) : (
            <HiOutlineShieldExclamation size={20} color="var(--mantine-color-yellow-6)" />
          )}
          <Text fw={500}>Two-factor authentication (TOTP)</Text>
          <Badge color={enabled ? 'green' : 'yellow'} size="sm">
            {enabled ? 'Enabled' : 'Disabled'}
          </Badge>
        </Group>
      </Group>

      <Text size="sm" c="dimmed">
        {enabled
          ? `2FA is active. You have ${remaining} backup code${remaining === 1 ? '' : 's'} remaining.`
          : 'Add an extra layer of security by requiring a code from an authenticator app at login.'}
      </Text>

      {setupError && (
        <Text size="sm" c="red" aria-live="polite">{setupError}</Text>
      )}

      {enabled ? (
        <>
          <Divider />
          <Group gap="sm">
            <Button variant="default" size="sm" leftSection={<HiOutlineKey size={14} />} onClick={onRegen}>
              Regenerate backup codes
            </Button>
            <Button variant="subtle" color="red" size="sm" onClick={onDisable}>
              Disable 2FA
            </Button>
          </Group>
        </>
      ) : (
        <Button
          size="sm"
          leftSection={<HiOutlineShieldCheck size={14} />}
          onClick={onStartSetup}
          loading={isStartingSetup}
        >
          Set up two-factor authentication
        </Button>
      )}
    </Stack>
  );
}
