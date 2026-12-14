import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PasswordForm } from '../src/components/account/PasswordForm';
import { TwoFactorSettings } from '../src/components/account/TwoFactorSettings';
import type { FormResult, TwoFactorActions } from '../src/components/account/types';
import { wrap } from './render';

const ok = async (): Promise<FormResult> => ({ success: true, error: null });
const fillPasswords = () => {
  for (const label of [/Current password/, /^New password/, /Confirm new password/]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value: 'long enough secret' } });
  }
};
const submit = async (name: RegExp) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};

describe('PasswordForm', () => {
  it('asks for the current password only when the account has one', () => {
    const { rerender } = wrap(<PasswordForm requestAction={ok} verifyAction={ok} />);
    expect(screen.getByLabelText(/Current password/)).toBeInTheDocument();

    rerender(<PasswordForm hasLocalPassword={false} requestAction={ok} verifyAction={ok} />);
    expect(screen.queryByLabelText(/Current password/)).toBeNull();
    expect(screen.getByRole('button', { name: /Set password/ })).toBeInTheDocument();
  });

  it('goes from the form to the emailed code to done', async () => {
    const verifyAction = vi.fn(ok);
    wrap(<PasswordForm requestAction={ok} verifyAction={verifyAction} />);

    fillPasswords();
    await submit(/Send verification code/);
    expect(await screen.findByText('Check your email')).toBeInTheDocument();

    const digits = screen.getAllByRole('textbox');
    for (const [i, input] of digits.entries()) fireEvent.change(input, { target: { value: String(i) } });
    await submit(/^Confirm$/);

    expect(verifyAction).toHaveBeenCalled();
    expect(await screen.findByText('Password updated')).toBeInTheDocument();
  });

  it('keeps the form and shows the refusal', async () => {
    wrap(
      <PasswordForm
        requestAction={async () => ({ success: false, error: 'Current password is incorrect' })}
        verifyAction={ok}
      />,
    );

    fillPasswords();
    await submit(/Send verification code/);

    expect(await screen.findByRole('alert')).toHaveTextContent('Current password is incorrect');
    expect(screen.getByLabelText(/Current password/)).toBeInTheDocument();
  });
});

function actions(overrides: Partial<TwoFactorActions> = {}): TwoFactorActions {
  return {
    setup: vi.fn().mockResolvedValue({ data: { qr_data_url: 'data:image/png;base64,AAAA', secret: 'SECRET' } }),
    enable: vi.fn().mockResolvedValue({ success: true, error: null, backup_codes: ['AAAA1111', 'BBBB2222'] }),
    disable: vi.fn(ok),
    regenerate: vi.fn(ok),
    ...overrides,
  };
}

describe('TwoFactorSettings', () => {
  it('sets up: QR code, first code, then the backup codes once', async () => {
    const acts = actions();
    wrap(<TwoFactorSettings initialStatus={{ enabled: false, backup_codes_remaining: 0 }} actions={acts} />);

    await submit(/Set up two-factor authentication/);
    expect(await screen.findByAltText('TOTP QR code')).toBeInTheDocument();

    await submit(/Enable 2FA/);
    expect(acts.enable).toHaveBeenCalled();
    expect(await screen.findByText('AAAA1111')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /saved my codes/ }));
    expect(await screen.findByText(/2FA is active\. You have 2 backup codes remaining\./)).toBeInTheDocument();
  });

  it('shows the setup error from the app', async () => {
    wrap(
      <TwoFactorSettings
        initialStatus={null}
        actions={actions({ setup: vi.fn().mockResolvedValue({ error: 'Too many requests.' }) })}
      />,
    );

    await submit(/Set up two-factor authentication/);

    expect(await screen.findByText('Too many requests.')).toBeInTheDocument();
  });

  it('disables with a code', async () => {
    const acts = actions();
    wrap(<TwoFactorSettings initialStatus={{ enabled: true, backup_codes_remaining: 8 }} actions={acts} />);

    fireEvent.click(screen.getByRole('button', { name: 'Disable 2FA' }));
    await submit(/^Disable 2FA$/);

    expect(acts.disable).toHaveBeenCalled();
    expect(await screen.findByRole('button', { name: /Set up two-factor authentication/ })).toBeInTheDocument();
  });
});
