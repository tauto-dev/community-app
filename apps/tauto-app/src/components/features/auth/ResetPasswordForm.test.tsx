import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@/test/render';

const push = vi.fn();
const resetPasswordAction = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/server/actions/invitation-link.actions', () => ({
  resetPasswordAction: (...a: unknown[]) => resetPasswordAction(...a),
}));

import { ResetPasswordForm } from './ResetPasswordForm';

async function fillAndSubmit(pw = 'Str0ng!Passw0rd', confirm = pw) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/^password/i), pw);
  await user.type(screen.getByLabelText(/^confirm password/i), confirm);
  await user.click(screen.getByRole('button', { name: /update password/i }));
}

describe('ResetPasswordForm', () => {
  beforeEach(() => vi.clearAllMocks());

  it('keeps submit disabled while the passwords differ', async () => {
    render(<ResetPasswordForm token="tok" />);
    await fillAndSubmit('Str0ng!Passw0rd', 'other');
    expect(screen.getByRole('button', { name: /update password/i })).toBeDisabled();
    expect(resetPasswordAction).not.toHaveBeenCalled();
  });

  it('sends the token and goes to login on success', async () => {
    resetPasswordAction.mockResolvedValue({ success: true });
    render(<ResetPasswordForm token="tok" />);
    await fillAndSubmit();
    await waitFor(() =>
      expect(resetPasswordAction).toHaveBeenCalledWith({ token: 'tok', new_password: 'Str0ng!Passw0rd' }),
    );
    expect(push).toHaveBeenCalledWith('/authentication/login?reason=password_reset');
  });

  it('shows the dead-link message and drops the form', async () => {
    resetPasswordAction.mockResolvedValue({ success: false, invalid: true });
    render(<ResetPasswordForm token="tok" />);
    await fillAndSubmit();
    expect(await screen.findByText(/no longer valid/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^password/i)).not.toBeInTheDocument();
  });

  it('shows a policy message and keeps the form', async () => {
    resetPasswordAction.mockResolvedValue({ success: false, error: 'Password is too common' });
    render(<ResetPasswordForm token="tok" />);
    await fillAndSubmit();
    expect(await screen.findByText('Password is too common')).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
  });
});
