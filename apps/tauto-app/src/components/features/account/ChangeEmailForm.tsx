/**
 * Change Email Form
 * Two-step OTP-verified email change
 * OTP is sent to the *new* address to confirm ownership
 */

'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import {
  Button,
  Group,
  PinInput,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { HiOutlineMail, HiOutlineCheckCircle } from 'react-icons/hi';
import { changeEmailRequestAction, changeEmailVerifyAction } from '@/server/actions/account.actions';
import CommunityEmailForm from './CommunityEmailForm';
import { initialFormState, type FormState } from '@/types/api.types';

type Step = 'form' | 'verify' | 'done';

export default function ChangeEmailForm({ community = false }: { community?: boolean }) {
  if (community) return <CommunityEmailForm />;
  return <CloudChangeEmailForm />;
}

function CloudChangeEmailForm() {
  const [step, setStep] = useState<Step>('form');
  const [newEmail, setNewEmail] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [code, setCode] = useState('');

  // Step transitions are decided right where the result becomes available,
  // not mirrored into `step` via a useEffect — avoids an extra render and a
  // second effect reacting to that effect's own state change.
  const handleRequest = async (prevState: FormState, formData: FormData) => {
    const result = await changeEmailRequestAction(prevState, formData);
    if (result.success) {
      setPendingEmail(result.data?.newEmail ?? newEmail);
      setStep('verify');
    }
    return result;
  };

  const handleVerify = async (prevState: FormState, formData: FormData) => {
    const result = await changeEmailVerifyAction(prevState, formData);
    if (result.success) {
      setStep('done');
    } else if (result.error) {
      setCode('');
    }
    return result;
  };

  const [requestState, requestAction, isRequestPending] = useActionState(handleRequest, initialFormState);
  const [verifyState, verifyAction, isVerifyPending] = useActionState(handleVerify, initialFormState);

  const verifyFormRef = useRef<HTMLFormElement>(null);

  // Auto-submit on 6 digits — synchronizes with the DOM form, a real external system.
  useEffect(() => {
    if (code.length === 6 && step === 'verify') {
      verifyFormRef.current?.requestSubmit();
    }
  }, [code, step]);

  if (step === 'done') {
    return (
      <Stack gap="xs" py="xs">
        <Group gap="xs">
          <HiOutlineCheckCircle size={15} className="text-teal-600 dark:text-teal-400 shrink-0" />
          <Text fw={600} size="sm">Email address updated</Text>
        </Group>
        <Text size="xs" c="dimmed">
          Your account is now linked to <strong>{pendingEmail}</strong>.
        </Text>
      </Stack>
    );
  }

  if (step === 'verify') {
    return (
      <form ref={verifyFormRef} action={verifyAction}>
        <input type="hidden" name="new_email" value={pendingEmail} />
        <input type="hidden" name="code" value={code} />
        <Stack gap="md" align="center">
          <Stack gap={2} align="center">
            <Text fw={600} size="sm">Check your new inbox</Text>
            <Text size="xs" c="dimmed" ta="center">
              Code sent to <strong>{pendingEmail}</strong>. Enter it to confirm ownership.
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
            <Text c="red.7" size="sm" ta="center" role="alert">{verifyState.error}</Text>
          )}

          <Button
            type="submit"
            color="violet"
            size="sm"
            loading={isVerifyPending}
            disabled={code.length < 6 || isVerifyPending}
            fullWidth
          >
            Confirm change
          </Button>

          <button
            type="button"
            className="text-xs text-content-muted hover:text-content-secondary transition-colors"
            onClick={() => { setStep('form'); setCode(''); }}
            disabled={isVerifyPending}
          >
            ← Back
          </button>
        </Stack>
      </form>
    );
  }

  return (
    <form action={requestAction}>
      <Stack gap="sm">
        <TextInput
          label="New email address"
          name="newEmail"
          type="email"
          placeholder="name@newdomain.com"
          leftSection={<HiOutlineMail size={16} />}
          required
          size="sm"
          value={newEmail}
          onChange={(e) => setNewEmail(e.currentTarget.value)}
          error={requestState.fieldErrors?.newEmail}
          description="We'll send a verification code to this address to confirm it's yours."
          autoComplete="email"
        />

        {requestState.error && (
          <Text c="red.7" size="sm" role="alert">{requestState.error}</Text>
        )}

        <div>
          <Button
            type="submit"
            color="violet"
            size="sm"
            loading={isRequestPending}
            disabled={!newEmail.trim() || isRequestPending}
            leftSection={<HiOutlineMail size={14} />}
          >
            Send verification code
          </Button>
        </div>
      </Stack>
    </form>
  );
}

