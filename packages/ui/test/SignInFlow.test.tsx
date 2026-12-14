import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { EmailCodeForm } from '../src/components/auth/EmailCodeForm';
import { SignInFlow } from '../src/components/auth/SignInFlow';
import type { FormResult } from '../src/components/account/types';
import { wrap } from './render';

const PROVIDERS = [{ id: 'google', name: 'Google' }];
const ok = async (): Promise<FormResult> => ({ success: true, error: null });

async function continueWith(email: string) {
  fireEvent.change(screen.getByLabelText(/Email/), { target: { value: email } });
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: /Continue$/ }));
  });
}

describe('SignInFlow', () => {
  it('starts with providers, notices and the email step', () => {
    const onProviderSelect = vi.fn();
    wrap(
      <SignInFlow
        providers={PROVIDERS}
        onProviderSelect={onProviderSelect}
        notices={['Your session has expired.']}
        passwordAction={ok}
        headings={{ email: 'Sign in to the admin console' }}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Sign in to the admin console' })).toBeInTheDocument();
    expect(screen.getByText('Your session has expired.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue$/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /Continue with Google/ }));
    expect(onProviderSelect).toHaveBeenCalledWith('google');
  });

  it('without identify, every email reaches the password step, and can go back', async () => {
    wrap(<SignInFlow onProviderSelect={vi.fn()} passwordAction={ok} />);

    await continueWith('ops@example.com');

    expect(await screen.findByLabelText(/Password/)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('readonly');
    fireEvent.click(screen.getByRole('button', { name: /Use a different email/ }));
    expect(await screen.findByRole('button', { name: /Continue$/ })).toBeInTheDocument();
  });

  it('sends unknown emails to the register step when the app provides one', async () => {
    const identify = vi.fn().mockResolvedValue(false);
    wrap(
      <SignInFlow
        onProviderSelect={vi.fn()}
        passwordAction={ok}
        identify={identify}
        renderRegister={(email) => <p>Register {email}</p>}
      />,
    );

    await continueWith('new@example.com');

    expect(identify).toHaveBeenCalledWith('new@example.com');
    expect(await screen.findByText('Register new@example.com')).toBeInTheDocument();
  });

  it('posts email, password and hidden fields, and shows the refusal', async () => {
    const passwordAction = vi.fn(async (_: FormResult, form: FormData): Promise<FormResult> => {
      expect(form.get('email')).toBe('ops@example.com');
      expect(form.get('password')).toBe('secret');
      expect(form.get('next')).toBe('/users');
      return { success: false, error: 'Invalid email or password.' };
    });
    wrap(
      <SignInFlow
        onProviderSelect={vi.fn()}
        passwordAction={passwordAction}
        hiddenFields={<input type="hidden" name="next" value="/users" />}
      />,
    );
    await continueWith('ops@example.com');

    fireEvent.change(await screen.findByLabelText(/Password/), { target: { value: 'secret' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Sign in$/ }));
    });

    await waitFor(() => expect(passwordAction).toHaveBeenCalledOnce());
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
  });

  it('stops the post when the app validator refuses', async () => {
    const passwordAction = vi.fn(ok);
    wrap(
      <SignInFlow
        onProviderSelect={vi.fn()}
        passwordAction={passwordAction}
        validate={() => ({ password: 'Too short' })}
      />,
    );
    await continueWith('ops@example.com');

    fireEvent.change(await screen.findByLabelText(/Password/), { target: { value: 'x' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Sign in$/ }));
    });

    expect(await screen.findByText('Too short')).toBeInTheDocument();
    expect(passwordAction).not.toHaveBeenCalled();
  });
});

describe('EmailCodeForm', () => {
  it('opens on the code step when the code was already sent, and resends from there', async () => {
    const send = vi.fn(ok);
    wrap(
      <EmailCodeForm
        email="new@example.com"
        initialStep="code"
        sendLabel="Send a new code"
        sendAction={send}
        verifyAction={ok}
      />,
    );

    expect(screen.getByText('new@example.com')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Verify & sign in/ })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Resend code' }));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Send a new code' }));
    });
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
  });
});
