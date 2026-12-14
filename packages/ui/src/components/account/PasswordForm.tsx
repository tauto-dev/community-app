/**
 * Change Password / Set Password Form
 *
 * - hasLocalPassword=true  → Change Password flow (current + new password, OTP confirm)
 * - hasLocalPassword=false → Set Password flow (new + confirm, OTP confirm, no current password)
 *
 * The app's Server Actions read `currentPassword`, `newPassword`,
 * `confirmNewPassword`, then `code`.
 */

'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import {
  Button,
  Divider,
  Group,
  PasswordInput,
  Stack,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { HiOutlineLockClosed, HiOutlineCheckCircle } from 'react-icons/hi';
import { OtpVerifyForm } from './OtpVerifyForm';
import { initialFormResult, type FormAction, type FormResult } from './types';

type Step = 'form' | 'verify' | 'done';

export interface PasswordFormProps {
  hasLocalPassword?: boolean;
  /** Step 1: check the passwords and email a code. */
  requestAction: FormAction;
  /** Step 2: check the code and apply the password. */
  verifyAction: FormAction;
}

export function PasswordForm({ hasLocalPassword = true, requestAction, verifyAction }: PasswordFormProps) {
  const [step, setStep] = useState<Step>('form');
  const [code, setCode] = useState('');

  // Step transitions are decided right where the result becomes available,
  // not mirrored into `step` via a useEffect — avoids an extra render and a
  // second effect reacting to that effect's own state change.
  const handleRequest = async (prevState: FormResult, formData: FormData) => {
    const result = await requestAction(prevState, formData);
    if (result.success) {
      setStep('verify');
    }
    return result;
  };

  const handleVerify = async (prevState: FormResult, formData: FormData) => {
    const result = await verifyAction(prevState, formData);
    if (result.success) {
      setStep('done');
    } else if (result.error) {
      setCode('');
    }
    return result;
  };

  const [requestState, dispatchRequest, isRequestPending] = useActionState(handleRequest, initialFormResult);
  const [verifyState, dispatchVerify, isVerifyPending]   = useActionState(handleVerify, initialFormResult);

  const verifyFormRef = useRef<HTMLFormElement>(null);

  // Auto-submit on 6 digits — synchronizes with the DOM form, a real external system.
  useEffect(() => {
    if (code.length === 6 && step === 'verify') {
      verifyFormRef.current?.requestSubmit();
    }
  }, [code, step]);

  const doneLabel = hasLocalPassword ? 'Password updated' : 'Password set';
  const doneBody  = hasLocalPassword
    ? 'Your new password is now active.'
    : 'You can now log in with your email and this password.';
  const changeAgainLabel = hasLocalPassword ? 'Change again' : 'Set a different password';

  if (step === 'done') {
    return (
      <Stack gap="xs" py="xs">
        <Group gap="xs">
          <HiOutlineCheckCircle size={15} className="text-teal-600 dark:text-teal-400 shrink-0" />
          <Text fw={600} size="sm">{doneLabel}</Text>
        </Group>
        <Text size="xs" c="dimmed">{doneBody}</Text>
        <UnstyledButton
          onClick={() => setStep('form')}
          className="text-xs text-brand-600 dark:text-brand-400 hover:underline w-fit"
        >
          {changeAgainLabel}
        </UnstyledButton>
      </Stack>
    );
  }

  if (step === 'verify') {
    return (
      <OtpVerifyForm
        formRef={verifyFormRef}
        action={dispatchVerify}
        code={code}
        onCodeChange={setCode}
        error={verifyState.error}
        pending={isVerifyPending}
        onBack={() => { setStep('form'); setCode(''); }}
      />
    );
  }

  // Set password form (no current password field)
  if (!hasLocalPassword) {
    return (
      <form action={dispatchRequest}>
        <Stack gap="sm">
          <Text size="xs" c="dimmed">
            Your account was created via an external provider. Set a local password
            to also enable email and password login.
          </Text>
          <PasswordInput
            label="New password"
            name="newPassword"
            placeholder="••••••••"
            leftSection={<HiOutlineLockClosed size={16} />}
            required
            size="sm"
            autoComplete="new-password"
          />
          <PasswordInput
            label="Confirm password"
            name="confirmNewPassword"
            placeholder="••••••••"
            leftSection={<HiOutlineLockClosed size={16} />}
            required
            size="sm"
            autoComplete="new-password"
          />

          {requestState.error && (
            <Text c="red.7" size="sm" role="alert">{requestState.error}</Text>
          )}

          <div>
            <Button
              type="submit"
              size="sm"
              loading={isRequestPending}
              leftSection={<HiOutlineLockClosed size={14} />}
            >
              Set password
            </Button>
          </div>
        </Stack>
      </form>
    );
  }

  // Change password form (has current password)
  return (
    <form action={dispatchRequest}>
      <Stack gap="sm">
        <PasswordInput
          label="Current password"
          name="currentPassword"
          placeholder="••••••••"
          leftSection={<HiOutlineLockClosed size={16} />}
          required
          size="sm"
          autoComplete="current-password"
        />
        <Divider />
        <PasswordInput
          label="New password"
          name="newPassword"
          placeholder="••••••••"
          leftSection={<HiOutlineLockClosed size={16} />}
          required
          size="sm"
          autoComplete="new-password"
        />
        <PasswordInput
          label="Confirm new password"
          name="confirmNewPassword"
          placeholder="••••••••"
          leftSection={<HiOutlineLockClosed size={16} />}
          required
          size="sm"
          autoComplete="new-password"
        />

        {requestState.error && (
          <Text c="red.7" size="sm" role="alert">{requestState.error}</Text>
        )}

        <div>
          <Button
            type="submit"
            size="sm"
            loading={isRequestPending}
            leftSection={<HiOutlineLockClosed size={14} />}
          >
            Send verification code
          </Button>
        </div>
      </Stack>
    </form>
  );
}

