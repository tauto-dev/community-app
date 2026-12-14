/**
 * TotpVerifyStep — inline 2FA challenge step within the login flow.
 *
 * Shown after successful credential check when the server returns
 * `requires_2fa: true` with a short-lived partial token.
 * On success, sets full auth cookies and redirects.
 */

'use client';

import { useActionState, useEffect, useTransition } from 'react';
import { Anchor } from '@mantine/core';
import { TwoFactorCodeStep } from '@tauto/ui';
import { verify2faAction, redirectAfterLogin } from '@/server/actions/two-factor-login.actions';
import { initialFormState } from '@/types/api.types';


interface TotpVerifyStepProps {
  partialToken: string;
  redirectTo?: string;
  email?: string;
  onBack?: () => void;
}

export function TotpVerifyStep({ partialToken, redirectTo, email, onBack }: TotpVerifyStepProps) {
  const [state, action, pending] = useActionState(verify2faAction, initialFormState);
  const [, startTransition] = useTransition();

  // After successful verification, redirect to the target page
  useEffect(() => {
    if (state.success) {
      startTransition(() => {
        redirectAfterLogin(redirectTo);
      });
    }
  }, [state.success, redirectTo]);

  return (
    <TwoFactorCodeStep
      action={action}
      pending={pending}
      error={state.error ?? undefined}
      hiddenFields={
        <>
          <input type="hidden" name="partial_token" value={partialToken} />
          {email && <input type="hidden" name="email" value={email} />}
        </>
      }
      footer={
        onBack && (
          <Anchor size="sm" c="dimmed" component="button" type="button" onClick={onBack}>
            Back to login
          </Anchor>
        )
      }
    />
  );
}
