'use client';

import { Anchor, Button, PinInput, Stack, Text, TextInput } from '@mantine/core';
import { useRef, useState, type ReactNode } from 'react';
import { HiOutlineShieldCheck } from 'react-icons/hi2';

export interface TwoFactorCodeStepProps {
  /** The form action (from `useActionState`); receives `code` and `use_backup`. */
  action: (formData: FormData) => void;
  pending?: boolean;
  error?: string;
  /** Hidden inputs the action needs (partial token, redirect target...). */
  hiddenFields?: ReactNode;
  /** Links under the backup-code toggle (e.g. back to sign-in). */
  footer?: ReactNode;
}

/**
 * Second sign-in step: a 6-digit authenticator code (submitted as soon as it is
 * complete) or a 10-character backup code. Rendering only: the app owns the
 * action and what happens on success.
 */
export function TwoFactorCodeStep({ action, pending = false, error, hiddenFields, footer }: TwoFactorCodeStepProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [useBackup, setUseBackup] = useState(false);

  const handlePinComplete = (value: string) => {
    if (!useBackup && value.length === 6 && formRef.current) {
      formRef.current.requestSubmit();
    }
  };

  return (
    <Stack gap="md">
      <Stack gap={4} align="center">
        <HiOutlineShieldCheck size={32} color="var(--text-brand)" aria-hidden />
        <Text fw={600} size="lg">Two-factor authentication</Text>
        <Text size="sm" c="dimmed" ta="center">
          {useBackup
            ? 'Enter one of your 10-character backup codes.'
            : 'Enter the 6-digit code from your authenticator app.'}
        </Text>
      </Stack>

      <form ref={formRef} action={action}>
        {hiddenFields}
        <input type="hidden" name="use_backup" value={String(useBackup)} />

        <Stack gap="sm">
          {useBackup ? (
            <TextInput
              name="code"
              placeholder="XXXXXXXXXX"
              maxLength={10}
              styles={{ input: { textTransform: 'uppercase', letterSpacing: '0.15em', fontFamily: 'monospace' } }}
              aria-label="Backup code"
            />
          ) : (
            <PinInput
              name="code"
              length={6}
              type="number"
              onComplete={handlePinComplete}
              aria-label="Authentication code"
              oneTimeCode
            />
          )}

          {error && (
            <Text size="sm" c="red" aria-live="polite">
              {error}
            </Text>
          )}

          <Button type="submit" loading={pending} fullWidth>
            Verify
          </Button>

          <Stack gap={4} align="center">
            <Anchor size="sm" component="button" type="button" onClick={() => setUseBackup((v) => !v)}>
              {useBackup ? 'Use authenticator app instead' : 'Use a backup code instead'}
            </Anchor>
            {footer}
          </Stack>
        </Stack>
      </form>
    </Stack>
  );
}
