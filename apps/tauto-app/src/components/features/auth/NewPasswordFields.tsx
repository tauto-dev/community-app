'use client';

import { useState } from 'react';
import { PasswordInput } from '@mantine/core';
import { HiOutlineLockClosed } from 'react-icons/hi';
import { MAX_PASSWORD_LENGTH, PasswordStrengthIndicator } from '@/components/ui';
import { passwordChecks } from '@/lib/validation/password-checks';

/** Password + confirm for the public invite and reset pages. Reports whether the pair can be submitted. */
export function NewPasswordFields({
  name,
  onValidChange,
  error,
  autoFocus,
}: {
  /** Form field name of the password (the confirm field is never submitted). */
  name: string;
  onValidChange: (valid: boolean) => void;
  error?: string | null;
  autoFocus?: boolean;
}) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const update = (pw: string, cf: string) => {
    setPassword(pw);
    setConfirm(cf);
    onValidChange(passwordChecks(pw, cf).canSubmit);
  };

  return (
    <>
      <PasswordInput
        label="Password"
        name={name}
        placeholder="••••••••"
        leftSection={<HiOutlineLockClosed size={16} />}
        value={password}
        onChange={(e) => update(e.currentTarget.value, confirm)}
        maxLength={MAX_PASSWORD_LENGTH}
        required
        autoFocus={autoFocus}
        error={error}
      />
      {password && <PasswordStrengthIndicator password={password} />}
      <PasswordInput
        label="Confirm password"
        placeholder="••••••••"
        leftSection={<HiOutlineLockClosed size={16} />}
        value={confirm}
        onChange={(e) => update(password, e.currentTarget.value)}
        maxLength={MAX_PASSWORD_LENGTH}
        required
        error={confirm && confirm !== password ? 'Passwords do not match' : undefined}
      />
    </>
  );
}
