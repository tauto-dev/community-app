/**
 * EmailCodeForm
 *
 * Sign-in with an emailed one-time code, for an email the sign-in flow already
 * knows: send the code, then enter its 6 digits (submitted as soon as they are
 * all typed). Shared by the customer app and the admin console; each passes
 * its own Server Actions, which redirect once signed in.
 */

'use client';

import { useActionState, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, PinInput, Stack, Text, UnstyledButton } from '@mantine/core';
import { HiOutlineMail } from 'react-icons/hi';
import { HiOutlineShieldCheck } from 'react-icons/hi2';

import { initialFormResult, type FormAction } from '../account/types';

export interface EmailCodeFormProps {
  email: string;
  /** Sends the code; reads `email` from the form. */
  sendAction: FormAction;
  /** Checks the code and signs in; reads `email` and `code`. */
  verifyAction: FormAction;
  /** Extra inputs posted with both forms (redirect target...). */
  hiddenFields?: ReactNode;
  /** Open on the code step when a code was already sent (e.g. at register). */
  initialStep?: 'email' | 'code';
  /** Label of the send button. */
  sendLabel?: string;
}

export function EmailCodeForm({
  email,
  sendAction,
  verifyAction,
  hiddenFields,
  initialStep = 'email',
  sendLabel = 'Send login code',
}: EmailCodeFormProps) {
  const [step, setStep] = useState<'email' | 'code'>(initialStep);
  const [code, setCode] = useState('');

  // Step changes happen where the result comes back, not in an effect.
  const handleSend: FormAction = async (prev, formData) => {
    const result = await sendAction(prev, formData);
    if (result.success) setStep('code');
    return result;
  };

  const handleVerify: FormAction = async (prev, formData) => {
    const result = await verifyAction(prev, formData);
    if (result.error) setCode('');
    return result;
  };

  const [sendState, sendFormAction, isSendPending] = useActionState(handleSend, initialFormResult);
  const [verifyState, verifyFormAction, isVerifyPending] = useActionState(handleVerify, initialFormResult);

  const verifyFormRef = useRef<HTMLFormElement>(null);

  // Auto-submit when all 6 digits are entered — synchronizes with the DOM form.
  useEffect(() => {
    if (code.length === 6 && step === 'code') {
      verifyFormRef.current?.requestSubmit();
    }
  }, [code, step]);

  const restart = () => {
    setStep('email');
    setCode('');
  };

  if (step === 'email') {
    return (
      <form action={sendFormAction} className="w-full">
        <input type="hidden" name="email" value={email} />
        {hiddenFields}
        <Stack gap="sm">
          {sendState.error && (
            <Text c="red.7" size="sm" role="alert">
              {sendState.error}
            </Text>
          )}
          <Button
            type="submit"
            size="sm"
            loading={isSendPending}
            disabled={!email.trim() || isSendPending}
            fullWidth
            leftSection={<HiOutlineMail size={15} />}
          >
            {sendLabel}
          </Button>
        </Stack>
      </form>
    );
  }

  return (
    <form ref={verifyFormRef} action={verifyFormAction} className="w-full">
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="code" value={code} />
      {hiddenFields}

      <Stack gap="lg" align="center">
        <Stack gap={2} align="center">
          <Text size="xs" c="dimmed">
            Code sent to
          </Text>
          <Text size="sm" fw={600}>
            {email}
          </Text>
        </Stack>

        <PinInput
          length={6}
          type="number"
          size="lg"
          placeholder="○"
          value={code}
          onChange={setCode}
          error={Boolean(verifyState.error)}
          disabled={isVerifyPending}
          autoFocus
        />

        {verifyState.error && (
          <Text c="red.7" size="sm" ta="center" role="alert">
            {verifyState.error}
          </Text>
        )}

        <Button
          type="submit"
          size="sm"
          loading={isVerifyPending}
          disabled={code.length < 6 || isVerifyPending}
          fullWidth
          leftSection={<HiOutlineShieldCheck size={15} />}
        >
          {isVerifyPending ? 'Signing in…' : 'Verify & sign in'}
        </Button>

        <UnstyledButton
          component="button"
          type="button"
          onClick={restart}
          disabled={isVerifyPending}
          className="text-xs text-content-muted hover:text-content-secondary transition-colors"
        >
          Resend code
        </UnstyledButton>
      </Stack>
    </form>
  );
}
