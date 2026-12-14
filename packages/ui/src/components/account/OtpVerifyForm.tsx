'use client';

import type { RefObject } from 'react';
import { Button, PinInput, Stack, Text } from '@mantine/core';

interface OtpVerifyFormProps {
  /** Ref the parent uses to auto-submit once `code` reaches 6 digits. */
  formRef: RefObject<HTMLFormElement | null>;
  /** `useActionState` dispatcher for the verify step. */
  action: (formData: FormData) => void;
  code: string;
  onCodeChange: (code: string) => void;
  /** Verify-step error message, if any. */
  error?: string | null;
  /** True while the verify action is in flight. */
  pending: boolean;
  /** Return to the form step (parent also clears the code). */
  onBack: () => void;
}

/**
 * "Check your email" OTP confirmation step, shared by the change-password and
 * set-password flows. The hidden `code` input keeps the field string-backed for
 * the Server Action; the parent owns `code` state and auto-submits this form.
 */
export function OtpVerifyForm({
  formRef,
  action,
  code,
  onCodeChange,
  error,
  pending,
  onBack,
}: OtpVerifyFormProps) {
  return (
    <form ref={formRef} action={action}>
      <input type="hidden" name="code" value={code} />
      <Stack gap="md" align="center">
        <Stack gap={2} align="center">
          <Text fw={600} size="sm">Check your email</Text>
          <Text size="xs" c="dimmed">
            We sent a 6-digit verification code to your email address.
          </Text>
        </Stack>

        <PinInput
          length={6}
          type="number"
          size="lg"
          placeholder="○"
          value={code}
          onChange={onCodeChange}
          error={Boolean(error)}
          disabled={pending}
          autoFocus
        />

        {error && (
          <Text c="red.7" size="sm" ta="center" role="alert">{error}</Text>
        )}

        <Button
          type="submit"
          size="sm"
          loading={pending}
          disabled={code.length < 6 || pending}
          fullWidth
        >
          Confirm
        </Button>

        <button
          type="button"
          className="text-xs text-content-muted hover:text-content-secondary transition-colors"
          onClick={onBack}
          disabled={pending}
        >
          ← Back
        </button>
      </Stack>
    </form>
  );
}
