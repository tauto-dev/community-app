/**
 * VerifyEmailStep — confirm a new account's email before the first sign-in.
 *
 * Shown after register, and after a correct password on an unconfirmed email:
 * the API has already emailed a code, so the form opens on the code step.
 * Entering it signs in (or leads to the TOTP step, via `verifyAction`).
 */

'use client';

import { Button, Stack, Text } from '@mantine/core';
import { EmailCodeForm, type FormAction } from '@tauto/ui';
import { HiOutlineArrowLeft } from 'react-icons/hi';

import { resendVerifyEmailAction } from '@/server/actions/otp.actions';

interface VerifyEmailStepProps {
  email: string;
  /** Checks the code and signs in; LoginForm wraps it for the TOTP step. */
  verifyAction: FormAction;
  callbackUrl?: string;
  onBack: () => void;
}

export function VerifyEmailStep({ email, verifyAction, callbackUrl, onBack }: VerifyEmailStepProps) {
  return (
    <Stack gap="md">
      <Stack gap={4} align="center">
        <Text fw={600} size="lg">
          Confirm your email
        </Text>
        <Text size="sm" c="dimmed" ta="center">
          Enter the 6-digit code we emailed you to finish setting up your account.
        </Text>
      </Stack>

      <EmailCodeForm
        email={email}
        initialStep="code"
        sendLabel="Send a new code"
        sendAction={resendVerifyEmailAction}
        verifyAction={verifyAction}
        hiddenFields={callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      />

      <Button
        variant="subtle"
        color="gray"
        size="xs"
        leftSection={<HiOutlineArrowLeft size={14} />}
        onClick={onBack}
      >
        Back to sign in
      </Button>
    </Stack>
  );
}
