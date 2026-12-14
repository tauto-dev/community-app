import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@/test/render';

const push = vi.fn();
const registerAction = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));
vi.mock('@/server/actions/auth.actions', () => ({ registerAction: (...a: unknown[]) => registerAction(...a) }));

import { RegisterStep } from './RegisterStep';

const base = { email: 'a@b.co', oauthProviders: [], onBack: vi.fn(), onVerificationRequired: vi.fn() };

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/full name/i), 'Ann Admin');
  await user.type(screen.getByLabelText('Password'), 'Str0ng!Passw0rd');
  await user.type(screen.getByLabelText('Confirm password'), 'Str0ng!Passw0rd');
  await user.click(screen.getByRole('button', { name: /create account/i }));
}

describe('RegisterStep', () => {
  beforeEach(() => vi.clearAllMocks());

  it('asks for the terms in cloud', () => {
    render(<RegisterStep {...base} />);
    expect(screen.getByRole('checkbox')).toBeInTheDocument();
  });

  it('offers the email-code method in cloud only', () => {
    const { unmount } = render(<RegisterStep {...base} />);
    expect(screen.getByText('Verify with a one-time code')).toBeInTheDocument();
    unmount();
    render(<RegisterStep {...base} isCommunity />);
    expect(screen.queryByText('Verify with a one-time code')).not.toBeInTheDocument();
  });

  it('has no terms checkbox in community and submits without one', async () => {
    registerAction.mockResolvedValue({ success: true, error: null, data: { signed_in: true } });
    render(<RegisterStep {...base} isCommunity />);
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    await fillAndSubmit();
    await waitFor(() => expect(registerAction).toHaveBeenCalled());
  });

  it('goes to /core once signed in', async () => {
    registerAction.mockResolvedValue({ success: true, error: null, data: { signed_in: true } });
    render(<RegisterStep {...base} isCommunity />);
    await fillAndSubmit();
    await waitFor(() => expect(push).toHaveBeenCalledWith('/core'));
  });

  it('hands a 2FA challenge to onTwoFactor', async () => {
    const data = { requires_2fa: true, requires_2fa_setup: false, partial_token: 'p', username: 'u' };
    registerAction.mockResolvedValue({ success: true, error: null, data });
    const onTwoFactor = vi.fn();
    render(<RegisterStep {...base} isCommunity onTwoFactor={onTwoFactor} />);
    await fillAndSubmit();
    await waitFor(() => expect(onTwoFactor).toHaveBeenCalledWith(data));
  });
});
