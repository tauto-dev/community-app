'use client';

import { useTransition, useState } from 'react';
import { Badge, Box, Card, Group, Text, ThemeIcon } from '@mantine/core';
import { HiOutlineShieldCheck } from 'react-icons/hi2';
import { updateNamespaceSettingsAction } from '@/server/actions/namespace.actions';
import { CardInfoNotice } from './CardInfoNotice';
import { WorkspaceToggleButton } from './WorkspaceToggleButton';
import { SetupGuideButton } from '@/components/ui/setup-guide';
import type { NamespaceSettings } from '@/types/two-factor.types';
import type { WorkspaceCapabilities } from '@/types/workspace-capabilities.types';

interface TwoFactorCardProps {
  namespace: string;
  settings: NamespaceSettings;
  capabilities: WorkspaceCapabilities;
}

/** Icon + title + enforcement badge. */
function TwoFactorHeader({ enforced }: { enforced: boolean }) {
  return (
    <Group justify="space-between" align="flex-start" wrap="nowrap" mb="sm">
      <Group gap="sm" wrap="nowrap">
        <ThemeIcon
          size={34}
          radius="md"
          variant="light"
          color="violet"
          style={{
            background: enforced ? 'var(--color-brand-100)' : undefined,
            transition: 'background 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <HiOutlineShieldCheck size={18} />
        </ThemeIcon>
        <Box style={{ minWidth: 0 }}>
          <Text fw={600} size="sm" truncate>
            Two-Factor Authentication
          </Text>
          <Text size="xs" c="dimmed" truncate>
            TOTP · Namespace policy
          </Text>
        </Box>
      </Group>
      <Badge
        variant="dot"
        size="sm"
        color={enforced ? 'violet' : 'gray'}
        style={{ flexShrink: 0, transition: 'color 300ms ease' }}
      >
        {enforced ? 'Enforced' : 'Optional'}
      </Badge>
    </Group>
  );
}

/** Bottom-of-card explanation of the current policy. */
function TwoFactorNotice({ enforced }: { enforced: boolean }) {
  if (enforced) {
    return (
      <CardInfoNotice variant="violet">
        All namespace members must have TOTP 2FA set up.
        Members without 2FA will be{' '}
        <Text component="span" size="xs" fw={600} c="var(--text-primary)">redirected to setup</Text>
        {' '}upon login.
      </CardInfoNotice>
    );
  }
  return (
    <CardInfoNotice variant="orange">
      2FA is optional. Members can configure it from their{' '}
      <Text component="span" size="xs" fw={600} c="var(--text-primary)">account settings</Text>.
    </CardInfoNotice>
  );
}

export default function TwoFactorCard({
  namespace,
  settings,
  capabilities,
}: TwoFactorCardProps) {
  const [isPending, startTransition] = useTransition();
  const [require2fa, setRequire2fa] = useState(settings.require_2fa);
  const [error, setError] = useState<string | null>(null);

  const canWrite = capabilities.security.write.allowed;
  const writeDisabledReason = capabilities.security.write.reason;

  const handleToggle = () => {
    const newValue = !require2fa;
    setError(null);
    setRequire2fa(newValue);

    const formData = new FormData();
    formData.set('require_2fa', String(newValue));

    startTransition(async () => {
      const result = await updateNamespaceSettingsAction(namespace, { success: false, error: null }, formData);
      if (!result.success) {
        setRequire2fa(!newValue);
        setError(result.error ?? 'Failed to update security settings');
      }
    });
  };

  return (
    <Card
      withBorder
      radius="md"
      p="md"
      className="ws-card flex h-full flex-col"
      style={{
        borderColor: require2fa ? 'var(--color-brand-300)' : undefined,
        transition: 'border-color 420ms cubic-bezier(0.22, 1, 0.36, 1) 40ms',
      }}
    >
      <TwoFactorHeader enforced={require2fa} />

      <WorkspaceToggleButton
        enabled={require2fa}
        onToggle={handleToggle}
        canWrite={canWrite}
        writeDisabledReason={writeDisabledReason}
        loading={isPending}
        ariaLabel={require2fa ? 'Disable 2FA enforcement' : 'Enforce 2FA for all members'}
        label={require2fa ? '2FA enforced' : '2FA optional'}
        enabledHint="Disable 2FA enforcement — members can use password-only login"
        disabledHint="Enforce 2FA — all members must set up TOTP before accessing this workspace"
        tooltipWidth={250}
      />

      {/* Info badges */}
      <Group gap={5} mb="xs">
        <Badge size="xs" variant="light" color={require2fa ? 'green' : 'gray'}>
          {require2fa ? 'All members' : 'Per-user'}
        </Badge>
        <Badge size="xs" variant="light" color="violet">TOTP</Badge>
      </Group>

      {/* Contextual info notice — pushed to bottom */}
      <Box mt="auto" pt="sm">
        <TwoFactorNotice enforced={require2fa} />

        <SetupGuideButton
          guideId="two-factor"
          label="What changes when 2FA is enforced"
          ctx={{ namespace, canWrite, writeDisabledReason }}
        />

        {/* Error feedback */}
        {error && (
          <Text size="xs" c="red" mt={4} aria-live="polite">{error}</Text>
        )}

        {/* Permission notice */}
        {!canWrite && (
          <Text size="xs" c="dimmed" pt="xs">
            {writeDisabledReason ?? 'You need admin permissions to change this setting.'}
          </Text>
        )}
      </Box>
    </Card>
  );
}
