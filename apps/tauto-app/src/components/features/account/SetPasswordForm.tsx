'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useInputState } from '@mantine/hooks';
import { Button, Stack, Text, PasswordInput, Group, UnstyledButton } from '@mantine/core';
import { HiOutlineLockClosed, HiOutlineCheckCircle } from 'react-icons/hi';
import { setPasswordRequestAction, setPasswordVerifyAction } from '@/server/actions/account.actions';
import { OtpVerifyForm } from './OtpVerifyForm';
import { initialFormState, type FormState } from '@/types/api.types';
import { PasswordStrengthIndicator, DEFAULT_PASSWORD_RULES, MAX_PASSWORD_LENGTH } from '@/components/ui';
import { charCount, INPUT_WRAPPER_ORDER } from '@/lib/validation/field-limits';

type Step = 'form' | 'verify' | 'done';

// helper to truncate string to max bytes (UTF-8)
function truncateToMaxBytes(s: string, maxBytes: number) {
  const encoder = new TextEncoder();
  if (encoder.encode(s).length <= maxBytes) return s;
  // binary search for max substring length that fits
  let lo = 0;
  let hi = s.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const sub = s.slice(0, mid);
    if (encoder.encode(sub).length <= maxBytes) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return s.slice(0, lo);
}

export default function SetPasswordForm() {
  const [step, setStep] = useState<Step>('form');
  const [code, setCode] = useState('');

  // Step transitions are decided right where the result becomes available,
  // not mirrored into `step` via a useEffect — avoids an extra render and a
  // second effect reacting to that effect's own state change.
  const handleRequest = async (prevState: FormState, formData: FormData) => {
    const result = await setPasswordRequestAction(prevState, formData);
    if (result.success) {
      setStep('verify');
    }
    return result;
  };

  const handleVerify = async (prevState: FormState, formData: FormData) => {
    const result = await setPasswordVerifyAction(prevState, formData);
    if (result.success) {
      setStep('done');
    } else if (result.error) {
      setCode('');
    }
    return result;
  };

  const [requestState, dispatchRequest, isRequestPending] = useActionState(handleRequest, initialFormState);
  const [verifyState, dispatchVerify, isVerifyPending]   = useActionState(handleVerify, initialFormState);
  const verifyFormRef = useRef<HTMLFormElement>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  // Local form state to drive dynamic validators and strength UI
  const [passwordValue, setPasswordValue] = useInputState('');
  const [confirmPasswordValue, setConfirmPasswordValue] = useState('');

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
          <Text fw={600} size="sm">Password set</Text>
        </Group>
        <Text size="xs" c="dimmed">You can now log in with your email and this password.</Text>
        <UnstyledButton
          onClick={() => { setStep('form'); setPasswordValue(''); setConfirmPasswordValue(''); }}
          className="text-xs text-brand-600 dark:text-brand-400 hover:underline w-fit"
        >
          Set a different password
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

  // compute client-side validity similar to register flow
  const meetsLength = passwordValue.length >= 8;
  const meetsRules = DEFAULT_PASSWORD_RULES.every((rule) => rule.re.test(passwordValue));
  const matchesConfirm = passwordValue.length > 0 && confirmPasswordValue === passwordValue;
  // bcrypt has a hard 72-byte limit — compute UTF-8 byte length
  const passwordByteLength = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(passwordValue).length : passwordValue.length;
  const withinBcryptLimit = passwordByteLength <= 72;
  const canSubmit = meetsLength && meetsRules && matchesConfirm && withinBcryptLimit;



  // form step
  return (
    <form
      ref={formRef}
      action={dispatchRequest}
      onSubmit={(e) => {
        if (!canSubmit) {
          e.preventDefault();
        }
      }}
    >
      <Stack gap="sm">
        <Text size="xs" c="dimmed">
          Your account was created via an external provider. Set a local password to also enable email and password login.
        </Text>

        <PasswordInput
          label="New password"
          name="newPassword"
          placeholder="••••••••"
          leftSection={<HiOutlineLockClosed size={16} />}
          required
          size="sm"
          autoComplete="new-password"
          value={passwordValue}
          onChange={setPasswordValue}
          maxLength={MAX_PASSWORD_LENGTH}
          description={charCount(passwordValue, MAX_PASSWORD_LENGTH)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ description: 'text-right' }}
          error={requestState?.fieldErrors?.newPassword ?? requestState.error}
        />

        {/* Only show strength + confirm when user started typing a password */}
        {passwordValue.length > 0 && (
          <>
            <PasswordStrengthIndicator password={passwordValue} minLength={8} />

            <PasswordInput
              label="Confirm password"
              name="confirmNewPassword"
              placeholder="••••••••"
              leftSection={<HiOutlineLockClosed size={16} />}
              required
              size="sm"
              autoComplete="new-password"
              value={confirmPasswordValue}
              onChange={(e) => setConfirmPasswordValue(e.currentTarget.value)}
              maxLength={MAX_PASSWORD_LENGTH}
              description={charCount(confirmPasswordValue, MAX_PASSWORD_LENGTH)}
              inputWrapperOrder={INPUT_WRAPPER_ORDER}
              classNames={{ description: 'text-right' }}
              error={requestState?.fieldErrors?.confirmNewPassword}
            />
          </>
        )}

        {requestState.error && (
          <Text c="red.7" size="sm" role="alert">{requestState.error}</Text>
        )}

        {!withinBcryptLimit && (
          <>
            <Text c="red.7" size="xs" role="alert">
              Password is too long for server hashing (max 72 bytes). Please shorten it or truncate before submitting.
            </Text>
            <div>
              <Button
                variant="subtle"
                color="gray"
                size="xs"
                onClick={() => {
                  const truncated = truncateToMaxBytes(passwordValue, 72);
                  setPasswordValue(truncated);
                  // wait for input to update then submit
                  setTimeout(() => formRef.current?.requestSubmit(), 0);
                }}
              >
                Truncate to 72 bytes and submit
              </Button>
            </div>
          </>
        )}

        <div>
          <Button
            type="submit"
            color={canSubmit ? 'violet' : 'gray'}
            size="sm"
            loading={isRequestPending}
            disabled={!canSubmit || isRequestPending}
            leftSection={<HiOutlineLockClosed size={14} />}
          >
            Set password
          </Button>
        </div>
      </Stack>
    </form>
  );
}
