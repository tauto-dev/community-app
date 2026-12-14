'use client';

import { useState, useTransition } from 'react';
import { Button, Stack, Text } from '@mantine/core';
import { useRouter } from 'next/navigation';
import { resetPasswordAction } from '@/server/actions/invitation-link.actions';
import { AUTH_REDIRECT_REASON, ROUTES } from '@/config/constants';
import { NewPasswordFields } from './NewPasswordFields';
import { LinkNoLongerValid } from './LinkNoLongerValid';

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [valid, setValid] = useState(false);
  // A transition stays pending through the navigation, so the spinner never flickers off.
  const [pending, startTransition] = useTransition();
  const [dead, setDead] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (dead) return <LinkNoLongerValid />;

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const new_password = String(new FormData(e.currentTarget).get('new_password') ?? '');
    startTransition(async () => {
      const res = await resetPasswordAction({ token, new_password });
      if (res.success) router.push(`${ROUTES.LOGIN}?reason=${AUTH_REDIRECT_REASON.PASSWORD_RESET}`);
      else if ('invalid' in res) setDead(true);
      else setError(res.error);
    });
  };

  return (
    <form onSubmit={submit}>
      <Stack gap="sm">
        <Text size="sm" c="dimmed">Choose a new password for your account.</Text>
        <NewPasswordFields autoFocus name="new_password" onValidChange={setValid} error={error} />
        <Button type="submit" fullWidth loading={pending} disabled={!valid || pending}>
          Update password
        </Button>
      </Stack>
    </form>
  );
}
