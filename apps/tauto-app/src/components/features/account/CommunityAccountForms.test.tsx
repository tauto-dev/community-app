import { beforeEach, expect, it, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@/test/render';
import { changeEmailNowAction, changePasswordNowAction, deleteAccountAction } from '@/server/actions/account.actions';
import ChangePasswordForm from './ChangePasswordForm';
import ChangeEmailForm from './ChangeEmailForm';
import DeleteAccountButton from '@/components/ui/buttons/DeleteAccountButton';

vi.mock('@/server/actions/account.actions', () => ({
  changePasswordNowAction: vi.fn(),
  changeEmailNowAction: vi.fn(),
  deleteAccountAction: vi.fn(),
  changePasswordRequestAction: vi.fn(),
  changePasswordVerifyAction: vi.fn(),
  setPasswordRequestAction: vi.fn(),
  setPasswordVerifyAction: vi.fn(),
  changeEmailRequestAction: vi.fn(),
  changeEmailVerifyAction: vi.fn(),
}));
vi.mock('@/app/authentication/logout/action', () => ({ default: vi.fn() }));

beforeEach(() => vi.resetAllMocks());

it('community password form posts the fields and shows the API error inline', async () => {
  vi.mocked(changePasswordNowAction).mockResolvedValue({ success: false, error: 'Current password is incorrect' });
  render(<ChangePasswordForm community hasTotp />);

  await userEvent.type(screen.getByLabelText(/Current password/), 'old');
  await userEvent.type(screen.getByLabelText(/^New password/), 'New-pass1!');
  await userEvent.type(screen.getByLabelText(/Confirm new password/), 'New-pass1!');
  await userEvent.type(screen.getByLabelText(/Authenticator code/), '123456');
  await userEvent.click(screen.getByRole('button', { name: 'Change password' }));

  expect(await screen.findByText('Current password is incorrect')).toBeInTheDocument();
  const fd = vi.mocked(changePasswordNowAction).mock.calls[0]![1];
  expect(fd.get('currentPassword')).toBe('old');
  expect(fd.get('totpCode')).toBe('123456');
});

it('community password form asks for a TOTP code only when 2FA is on', () => {
  render(<ChangePasswordForm community />);
  expect(screen.queryByLabelText(/Authenticator code/)).toBeNull();
});

it('community email form posts the address and password, with no code step', async () => {
  vi.mocked(changeEmailNowAction).mockResolvedValue({ success: false, error: 'That address is reserved by a pending invitation.' });
  render(<ChangeEmailForm community />);

  await userEvent.type(screen.getByLabelText(/New email address/), 'a@b.co');
  await userEvent.type(screen.getByLabelText(/Current password/), 'pw');
  await userEvent.click(screen.getByRole('button', { name: 'Change email' }));

  expect(await screen.findByText(/reserved by a pending invitation/)).toBeInTheDocument();
  const fd = vi.mocked(changeEmailNowAction).mock.calls[0]![1];
  expect([fd.get('newEmail'), fd.get('currentPassword')]).toEqual(['a@b.co', 'pw']);
});

it('cloud forms keep the code step', () => {
  render(<ChangeEmailForm />);
  expect(screen.getByRole('button', { name: 'Send verification code' })).toBeInTheDocument();
  expect(screen.queryByLabelText(/Current password/)).toBeNull();
});

it('community delete sends the password and shows the error inline', async () => {
  vi.mocked(deleteAccountAction).mockResolvedValue({ success: false, error: 'Password is incorrect' });
  render(<DeleteAccountButton community />);

  await userEvent.click(screen.getByRole('button', { name: /Delete account/ }));
  await userEvent.type(await screen.findByLabelText(/Type DELETE/), 'DELETE');
  await userEvent.type(screen.getByLabelText(/Current password/), 'pw');
  await userEvent.click(screen.getByRole('button', { name: /Delete my account/ }));

  await waitFor(() => expect(deleteAccountAction).toHaveBeenCalledWith('pw'));
  expect(await screen.findByText('Password is incorrect')).toBeInTheDocument();
});

it('cloud delete sends no password', async () => {
  vi.mocked(deleteAccountAction).mockResolvedValue({ success: true });
  render(<DeleteAccountButton />);

  await userEvent.click(screen.getByRole('button', { name: /Delete account/ }));
  await userEvent.type(await screen.findByLabelText(/Type DELETE/), 'DELETE');
  await userEvent.click(screen.getByRole('button', { name: /Delete my account/ }));

  await waitFor(() => expect(deleteAccountAction).toHaveBeenCalledWith(undefined));
});
