'use client';

/**
 * Community edition: one form, no emailed code. The API ends every session on
 * success, so show a short message then sign out to the login page.
 */
import { useActionState, useEffect } from 'react';
import { Button, PasswordInput, Stack, Text, TextInput } from '@mantine/core';
import { HiOutlineMail } from 'react-icons/hi';
import { changeEmailNowAction } from '@/server/actions/account.actions';
import Logout from '@/app/authentication/logout/action';
import { initialFormState } from '@/types/api.types';

const SIGN_OUT_DELAY_MS = 2000;

export default function CommunityEmailForm() {
  const [state, action, pending] = useActionState(changeEmailNowAction, initialFormState);

  useEffect(() => {
    if (!state.success) return;
    const timer = setTimeout(() => void Logout(), SIGN_OUT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state.success]);

  return (
    <form action={action}>
      <Stack gap="sm">
        <TextInput
          label="New email address"
          name="newEmail"
          type="email"
          required
          size="sm"
          autoComplete="email"
          leftSection={<HiOutlineMail size={16} />}
          error={state.fieldErrors?.newEmail}
        />
        <PasswordInput
          label="Current password"
          name="currentPassword"
          required
          size="sm"
          autoComplete="current-password"
          error={state.fieldErrors?.currentPassword}
        />
        {state.error && <Text c="red.7" size="sm" role="alert">{state.error}</Text>}
        {state.success && (
          <Text size="sm" role="status" c="teal.7">Email address updated. Signing you out, sign in again with the new address.</Text>
        )}
        <div>
          <Button type="submit" size="sm" loading={pending} disabled={state.success} leftSection={<HiOutlineMail size={14} />}>
            Change email
          </Button>
        </div>
      </Stack>
    </form>
  );
}
