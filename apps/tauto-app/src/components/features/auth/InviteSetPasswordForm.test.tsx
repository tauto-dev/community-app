import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@/test/render';

const push = vi.fn();
const registerAction = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/server/actions/auth.actions', () => ({ registerAction: (...a: unknown[]) => registerAction(...a) }));
vi.mock('./TotpVerifyStep', () => ({ TotpVerifyStep: () => <div>totp step</div> }));

import { InviteSetPasswordForm } from './InviteSetPasswordForm';

const expiresAt = '2030-01-01T00:00:00Z';

async function submit(extra?: (user: ReturnType<typeof userEvent.setup>) => Promise<void>) {
  const user = userEvent.setup();
  await extra?.(user);
  await user.type(screen.getByLabelText(/^password/i), 'Str0ng!Passw0rd');
  await user.type(screen.getByLabelText(/^confirm password/i), 'Str0ng!Passw0rd');
  await user.click(screen.getByRole('button', { name: /create account/i }));
}

const sent = () => Object.fromEntries((registerAction.mock.calls[0]![1] as FormData).entries());

describe('InviteSetPasswordForm', () => {
  beforeEach(() => vi.clearAllMocks());

  it('plain name: name is fixed, the user gives an email', async () => {
    registerAction.mockResolvedValue({ success: true, error: null, data: { signed_in: true } });
    render(<InviteSetPasswordForm token="tok" invitedName="ann" expiresAt={expiresAt} />);
    expect(screen.getByLabelText(/^name/i)).toHaveAttribute('readonly');
    await submit((u) => u.type(screen.getByLabelText(/^email/i), 'ann@example.com'));
    await waitFor(() => expect(registerAction).toHaveBeenCalled());
    expect(sent()).toMatchObject({
      name: 'ann',
      email: 'ann@example.com',
      invitation_token: 'tok',
      password: 'Str0ng!Passw0rd',
      terms: 'on',
    });
    await waitFor(() => expect(push).toHaveBeenCalledWith('/core'));
  });

  it('email invite: email is fixed, the user picks a username', async () => {
    registerAction.mockResolvedValue({ success: true, error: null, data: { signed_in: true } });
    render(<InviteSetPasswordForm token="tok" invitedName="ann@example.com" expiresAt={expiresAt} />);
    expect(screen.getByLabelText(/^email/i)).toHaveAttribute('readonly');
    await submit((u) => u.type(screen.getByLabelText(/^username/i), 'annie'));
    await waitFor(() => expect(registerAction).toHaveBeenCalled());
    expect(sent()).toMatchObject({ name: 'annie', email: 'ann@example.com', invitation_token: 'tok' });
  });

  it('shows the 2FA step', async () => {
    registerAction.mockResolvedValue({
      success: true,
      error: null,
      data: { requires_2fa: true, requires_2fa_setup: false, partial_token: 'p', username: 'ann' },
    });
    render(<InviteSetPasswordForm token="tok" invitedName="ann@example.com" expiresAt={expiresAt} />);
    await submit((u) => u.type(screen.getByLabelText(/^username/i), 'annie'));
    expect(await screen.findByText('totp step')).toBeInTheDocument();
  });

  it('sends 2FA setup to the account page', async () => {
    registerAction.mockResolvedValue({
      success: true,
      error: null,
      data: { requires_2fa: false, requires_2fa_setup: true, partial_token: 'p', username: 'ann' },
    });
    render(<InviteSetPasswordForm token="tok" invitedName="ann@example.com" expiresAt={expiresAt} />);
    await submit((u) => u.type(screen.getByLabelText(/^username/i), 'annie'));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/core/account?tab=2fa'));
  });

  it('shows a conflict inline and keeps the form', async () => {
    registerAction.mockResolvedValue({ success: false, error: 'Name already exists' });
    render(<InviteSetPasswordForm token="tok" invitedName="ann@example.com" expiresAt={expiresAt} />);
    await submit((u) => u.type(screen.getByLabelText(/^username/i), 'annie'));
    expect(await screen.findByText('Name already exists')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/^username/i)).toHaveValue('annie');
  });

  it('turns the invitation_invalid code into the no-longer-valid message', async () => {
    registerAction.mockResolvedValue({ success: false, error: 'Invalid', code: 'invitation_invalid' });
    render(<InviteSetPasswordForm token="tok" invitedName="ann@example.com" expiresAt={expiresAt} />);
    await submit((u) => u.type(screen.getByLabelText(/^username/i), 'annie'));
    expect(await screen.findByText(/no longer valid/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /create account/i })).not.toBeInTheDocument();
  });
});
