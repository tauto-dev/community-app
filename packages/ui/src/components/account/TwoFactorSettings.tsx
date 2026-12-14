/**
 * TwoFactorSettings — TOTP 2FA management for an account page.
 *
 * Load it client-only (next/dynamic, ssr: false): QR codes are data URLs, no SSR value.
 * States: idle → setup (QR shown) → enabled (backup codes shown). The app
 * passes its four Server Actions.
 */

'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { Anchor, Button, Group, Image, Paper, PinInput, Stack, Text, Title } from '@mantine/core';
import { BackupCodesNotice, CodeConfirmForm, TwoFactorIdle } from './TwoFactorViews';
import {
  initialFormResult,
  type BackupCodesResult,
  type TotpSetupData,
  type TwoFactorActions,
  type TwoFactorStatus,
} from './types';

const initialTwoFaState: BackupCodesResult = { ...initialFormResult };

export interface TwoFactorSettingsProps {
  initialStatus: TwoFactorStatus | null;
  actions: TwoFactorActions;
}

type ViewState = 'idle' | 'setup' | 'confirm_disable' | 'regen_codes';

export function TwoFactorSettings({ initialStatus, actions }: TwoFactorSettingsProps) {
  const [view, setView] = useState<ViewState>('idle');
  const [setupData, setSetupData] = useState<TotpSetupData | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [status, setStatus] = useState<TwoFactorStatus | null>(initialStatus);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [isStartingSetup, setIsStartingSetup] = useState(false);

  const enableFormRef = useRef<HTMLFormElement>(null);
  const disableFormRef = useRef<HTMLFormElement>(null);
  const regenFormRef = useRef<HTMLFormElement>(null);

  // Related state writes happen together where each action's result lands,
  // not scattered across a useEffect watching that result — one snapshot,
  // one render, instead of a cascade of setters each triggering their own.
  const handleEnable = async (prevState: BackupCodesResult, formData: FormData) => {
    const result = await actions.enable(prevState, formData);
    if (result.success && result.backup_codes) {
      setBackupCodes(result.backup_codes);
      setStatus({ enabled: true, backup_codes_remaining: result.backup_codes.length });
      setView('idle');
      setSetupData(null);
    }
    return result;
  };

  const handleRegen = async (prevState: BackupCodesResult, formData: FormData) => {
    const result = await actions.regenerate(prevState, formData);
    if (result.success && result.backup_codes) {
      setBackupCodes(result.backup_codes);
      setStatus((s) => s ? { ...s, backup_codes_remaining: result.backup_codes!.length } : s);
      setView('idle');
    }
    return result;
  };

  const [enableState, enableAction, enablePending] = useActionState(handleEnable, initialTwoFaState);
  const [disableState, disableAction, disablePending] = useActionState(actions.disable, initialFormResult);
  const [regenState, regenAction, regenPending] = useActionState(handleRegen, initialTwoFaState);

  // Handle disable success — only 2 related writes, not a chain.
  useEffect(() => {
    if (disableState.success) {
      setStatus({ enabled: false, backup_codes_remaining: 0 });
      setView('idle');
    }
  }, [disableState]);

  const handleStartSetup = async () => {
    setIsStartingSetup(true);
    setSetupError(null);
    try {
      const res = await actions.setup();
      if (res.error) {
        setSetupError(res.error);
      } else if (res.data) {
        setSetupData(res.data);
        setView('setup');
      }
    } finally {
      setIsStartingSetup(false);
    }
  };

  const handleEnablePinComplete = (value: string) => {
    if (value.length === 6 && enableFormRef.current) {
      enableFormRef.current.requestSubmit();
    }
  };

  // -------------------------------------------------------------------------
  // Backup codes display (shown once after enable or regen)
  // -------------------------------------------------------------------------
  if (backupCodes) {
    return <BackupCodesNotice codes={backupCodes} onDone={() => setBackupCodes(null)} />;
  }

  // -------------------------------------------------------------------------
  // Setup view — QR code + first code confirmation
  // -------------------------------------------------------------------------
  if (view === 'setup' && setupData) {
    return (
      <Stack gap="md">
        <Title order={5}>Set up authenticator app</Title>
        <Text size="sm" c="dimmed">
          Scan the QR code below with your authenticator app (Google Authenticator, Authy, etc.),
          then enter the 6-digit code to confirm.
        </Text>

        <Paper withBorder p="md" radius="md" style={{ display: 'flex', justifyContent: 'center' }}>
          <Image src={setupData.qr_data_url} alt="TOTP QR code" w={180} h={180} />
        </Paper>

        <Text size="xs" c="dimmed" ta="center">
          Can&apos;t scan?{' '}
          <Anchor
            size="xs"
            component="button"
            type="button"
            onClick={() => navigator.clipboard?.writeText(setupData.secret)}
          >
            Copy secret key
          </Anchor>
        </Text>

        <form ref={enableFormRef} action={enableAction}>
          <Stack gap="sm">
            <Text size="sm" fw={500}>Enter the 6-digit code from your app:</Text>
            <PinInput
              name="code"
              length={6}
              type="number"
              onComplete={handleEnablePinComplete}
              aria-label="Authentication code"
            />
            {enableState.error && (
              <Text size="sm" c="red" aria-live="polite">{enableState.error}</Text>
            )}
            <Group>
              <Button type="submit" loading={enablePending}>
                Enable 2FA
              </Button>
              <Button variant="default" onClick={() => setView('idle')}>
                Cancel
              </Button>
            </Group>
          </Stack>
        </form>
      </Stack>
    );
  }

  // -------------------------------------------------------------------------
  // Disable confirm view
  // -------------------------------------------------------------------------
  if (view === 'confirm_disable') {
    return (
      <CodeConfirmForm
        formRef={disableFormRef}
        action={disableAction}
        title="Disable two-factor authentication"
        description="Enter your current authenticator code to confirm."
        error={disableState.error}
        pending={disablePending}
        submitLabel="Disable 2FA"
        submitColor="red"
        onCancel={() => setView('idle')}
      />
    );
  }

  // -------------------------------------------------------------------------
  // Regen backup codes view
  // -------------------------------------------------------------------------
  if (view === 'regen_codes') {
    return (
      <CodeConfirmForm
        formRef={regenFormRef}
        action={regenAction}
        title="Regenerate backup codes"
        description="Enter your current authenticator code. Your old backup codes will be invalidated."
        error={regenState.error}
        pending={regenPending}
        submitLabel="Regenerate codes"
        onCancel={() => setView('idle')}
      />
    );
  }

  // -------------------------------------------------------------------------
  // Idle view — status + enable/manage actions
  // -------------------------------------------------------------------------
  return (
    <TwoFactorIdle
      status={status}
      setupError={setupError}
      isStartingSetup={isStartingSetup}
      onStartSetup={handleStartSetup}
      onRegen={() => setView('regen_codes')}
      onDisable={() => setView('confirm_disable')}
    />
  );
}
