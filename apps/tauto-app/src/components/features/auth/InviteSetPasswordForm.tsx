'use client';

import { useActionState, useState } from 'react';
import { Button, Paper, Stack, Text, TextInput } from '@mantine/core';
import { useRouter } from 'next/navigation';
import { HiOutlineMail, HiOutlineUser, HiOutlineUserAdd } from 'react-icons/hi';
import { registerAction, type TwoFactorChallengeData } from '@/server/actions/auth.actions';
import { initialFormState, type FormState } from '@/types/api.types';
import { ROUTES } from '@/config/constants';
import { FIELD_LIMITS } from '@/lib/validation/field-limits';
import { NewPasswordFields } from './NewPasswordFields';
import { LinkNoLongerValid } from './LinkNoLongerValid';
import { TotpVerifyStep } from './TotpVerifyStep';

/**
 * Accept an invitation: the API only claims it when the invited name equals the
 * new account's name or email, so one of the two is fixed and the user gives the other.
 */
export function InviteSetPasswordForm({
  token,
  invitedName,
  expiresAt,
}: {
  token: string;
  invitedName: string;
  expiresAt: string;
}) {
  const router = useRouter();
  const [valid, setValid] = useState(false);
  const [challenge, setChallenge] = useState<TwoFactorChallengeData | null>(null);
  // Controlled: a failed submit resets uncontrolled form fields.
  const [typed, setTyped] = useState('');
  const invitedByEmail = invitedName.includes('@');

  const handle = async (prev: FormState, formData: FormData) => {
    const result = await registerAction(prev, formData);
    if (result.success && result.data) {
      const data = result.data;
      if ('signed_in' in data) router.push(ROUTES.CORE);
      else if ('requires_2fa_setup' in data && data.requires_2fa_setup) router.push('/core/account?tab=2fa');
      else if ('requires_2fa' in data && data.requires_2fa) {
        setChallenge({ ...data, email: formData.get('email')?.toString() } as TwoFactorChallengeData);
      }
    }
    return result;
  };
  const [state, formAction, pending] = useActionState(handle, initialFormState);

  if (challenge) {
    return <TotpVerifyStep partialToken={challenge.partial_token} email={(challenge as { email?: string }).email} />;
  }
  if (state.code === 'invitation_invalid') return <LinkNoLongerValid />;

  return (
    <form action={formAction}>
      <Stack gap="sm">
        <Text size="sm" c="dimmed">
          You were invited as <strong>{invitedName}</strong>. Set a password to create your account.
        </Text>
        <input type="hidden" name="invitation_token" value={token} />
        <input type="hidden" name="terms" value="on" />
        <TextInput
          label={invitedByEmail ? 'Username' : 'Name'}
          name="name"
          leftSection={<HiOutlineUser size={16} />}
          {...(invitedByEmail ? { autoFocus: true, maxLength: FIELD_LIMITS.USER_NAME, value: typed, onChange: (e) => setTyped(e.currentTarget.value) } : { readOnly: true, defaultValue: invitedName })}
          required
        />
        <TextInput
          label="Email"
          name="email"
          type="email"
          leftSection={<HiOutlineMail size={16} />}
          {...(invitedByEmail ? { readOnly: true, defaultValue: invitedName } : { autoFocus: true, value: typed, onChange: (e) => setTyped(e.currentTarget.value) })}
          required
        />
        <NewPasswordFields name="password" onValidChange={setValid} />
        {state.error && (
          <Paper p="sm" radius="md" className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <Text c="red" size="sm" role="alert">{state.error}</Text>
          </Paper>
        )}
        <Button type="submit" fullWidth loading={pending} disabled={!valid || pending} leftSection={<HiOutlineUserAdd size={18} />}>
          Create account
        </Button>
        <Text size="xs" c="dimmed" ta="center">
          Link valid until {expiresAt.slice(0, 10)} (UTC)
        </Text>
      </Stack>
    </form>
  );
}
