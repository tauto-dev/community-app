import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '@/test/render';

const identifyEmailAction = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('@/config/env', () => ({ env: { NEXT_PUBLIC_OTP_AUTH_ENABLED: true, LOG_LEVEL: 'silent', NODE_ENV: 'test' } }));
vi.mock('@/server/actions/auth.actions', () => ({
  identifyEmailAction: (...a: unknown[]) => identifyEmailAction(...a),
  loginAction: vi.fn(),
  registerAction: vi.fn(),
}));
vi.mock('@/server/actions/otp.actions', () => ({
  sendOtpAction: vi.fn(),
  verifyEmailAction: vi.fn(),
  verifyOtpLoginAction: vi.fn(),
}));

import LoginForm from './LoginForm';

const FOOTER = 'Forgot your password? Ask your administrator.';

async function enterEmail() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/email/i), 'a@b.co');
  await user.click(screen.getByRole('button', { name: /continue/i }));
}

describe('LoginForm', () => {
  beforeEach(() => identifyEmailAction.mockReset());

  it('confirms a finished password reset', () => {
    render(<LoginForm isCommunity passwordReset />);
    expect(screen.getByText('Password updated. Sign in with your new password.')).toBeInTheDocument();
  });

  it('offers the email code in cloud when the env flag is on', async () => {
    identifyEmailAction.mockResolvedValue({ exists: true });
    render(<LoginForm />);
    await enterEmail();
    expect(await screen.findByText('Email code')).toBeInTheDocument();
  });

  it('hides the email code in community even with the env flag on', async () => {
    identifyEmailAction.mockResolvedValue({ exists: true });
    render(<LoginForm isCommunity registrationOpen />);
    await enterEmail();
    expect(await screen.findByLabelText('Password', { exact: false, selector: 'input' })).toBeInTheDocument();
    expect(screen.queryByText('Email code')).not.toBeInTheDocument();
  });

  it('shows the register step for an unknown email when registration is open', async () => {
    identifyEmailAction.mockResolvedValue({ exists: false });
    render(<LoginForm isCommunity registrationOpen />);
    await enterEmail();
    expect(await screen.findByRole('button', { name: /create account/i })).toBeInTheDocument();
  });

  it('says registration is closed for an unknown email when registration is closed', async () => {
    identifyEmailAction.mockResolvedValue({ exists: false });
    render(<LoginForm isCommunity registrationOpen={false} />);
    await enterEmail();
    expect(await screen.findByText(/registration is closed/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /create account/i })).not.toBeInTheDocument();
    expect(screen.queryByText(FOOTER)).not.toBeInTheDocument();
  });

  it('shows the administrator note on the community password step only', async () => {
    identifyEmailAction.mockResolvedValue({ exists: true });
    render(<LoginForm isCommunity registrationOpen={false} />);
    expect(screen.queryByText(FOOTER)).not.toBeInTheDocument(); // email step
    await enterEmail();
    expect(await screen.findByText(FOOTER)).toBeInTheDocument();
  });

  it('has no administrator note in cloud', async () => {
    identifyEmailAction.mockResolvedValue({ exists: true });
    render(<LoginForm />);
    await enterEmail();
    await screen.findByLabelText('Password', { exact: false, selector: 'input' });
    expect(screen.queryByText(FOOTER)).not.toBeInTheDocument();
  });

  it('labels the oidc button with its display name and drops the terms note in community', () => {
    const oidc = [{ id: 'oidc', name: 'Acme SSO', provider_type: 'oidc' }];
    render(<LoginForm isCommunity oauthProviders={oidc} />);
    expect(screen.getByText('Sign in with Acme SSO')).toBeInTheDocument();
    expect(screen.queryByText(/Terms of Service/)).not.toBeInTheDocument();
  });

  it('falls back to "Sign in with SSO" when the provider has no name', () => {
    render(<LoginForm isCommunity oauthProviders={[{ id: 'oidc', name: '', provider_type: 'oidc' }]} />);
    expect(screen.getByText('Sign in with SSO')).toBeInTheDocument();
  });

  it('keeps the cloud button label and terms note', () => {
    render(<LoginForm oauthProviders={[{ id: 'google', name: 'Google', provider_type: 'google' }]} />);
    expect(screen.getByText('Continue with Google')).toBeInTheDocument();
    expect(screen.getByText(/Terms of Service/)).toBeInTheDocument();
  });
});
