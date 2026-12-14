'use client';

/** Community edition: the API applies the change at once, no emailed code. */
import { useActionState } from 'react';
import { Button, PasswordInput, Stack, Text, TextInput } from '@mantine/core';
import { HiOutlineLockClosed, HiOutlineCheckCircle } from 'react-icons/hi';
import { changePasswordNowAction } from '@/server/actions/account.actions';
import { initialFormState } from '@/types/api.types';

export default function CommunityPasswordForm({ hasTotp = false }: { hasTotp?: boolean }) {
  const [state, action, pending] = useActionState(changePasswordNowAction, initialFormState);

  return (
    <form action={action}>
      <Stack gap="sm">
        <PasswordInput
          label="Current password"
          name="currentPassword"
          required
          size="sm"
          autoComplete="current-password"
          error={state.fieldErrors?.currentPassword}
        />
        <PasswordInput
          label="New password"
          name="newPassword"
          required
          size="sm"
          autoComplete="new-password"
          error={state.fieldErrors?.newPassword}
        />
        <PasswordInput
          label="Confirm new password"
          name="confirmNewPassword"
          required
          size="sm"
          autoComplete="new-password"
          error={state.fieldErrors?.confirmNewPassword}
        />
        {hasTotp && (
          <TextInput
            label="Authenticator code"
            name="totpCode"
            required
            size="sm"
            inputMode="numeric"
            autoComplete="one-time-code"
          />
        )}
        {state.error && <Text c="red.7" size="sm" role="alert">{state.error}</Text>}
        {state.success && (
          <Text size="sm" role="status" c="teal.7">
            <HiOutlineCheckCircle size={15} className="inline mr-1" />
            Password updated.
          </Text>
        )}
        <div>
          <Button type="submit" size="sm" loading={pending} leftSection={<HiOutlineLockClosed size={14} />}>
            Change password
          </Button>
        </div>
      </Stack>
    </form>
  );
}
