/**
 * LoginForm
 *
 * The customer app's sign-in: the shared identity-first flow (packages/ui
 * SignInFlow, also used by the admin console) with this app's actions —
 * account lookup, registration, email code, the inline TOTP step and the
 * email confirmation a new account needs before its first password sign-in.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { EmailCodeForm, SignInFlow, type OAuthProvider, type SignInValidator } from '@tauto/ui';

import {
  identifyEmailAction,
  loginAction,
  type TwoFactorChallengeData as LoginActionTwoFactorData,
} from '@/server/actions/auth.actions';
import type { FormState } from '@/types/api.types';
import { loginSchema } from '@/lib/validation/schemas';
import { sendOtpAction, verifyEmailAction, verifyOtpLoginAction } from '@/server/actions/otp.actions';
import type { EmailVerificationRequired } from '@/types/email-verification.types';
import { OAuthTermsNote } from './SocialLoginButtons';
import { handleOAuthLogin, labelProviders } from './socialLogin';
import { TotpVerifyStep } from './TotpVerifyStep';
import { RegisterStep } from './RegisterStep';
import { VerifyEmailStep } from './VerifyEmailStep';
import { RegistrationClosed } from './RegistrationClosed';
import { env } from '@/config/env';

interface TwoFactorChallengeData extends LoginActionTwoFactorData {
  email?: string;
}

const EMPTY_OAUTH_PROVIDERS: OAuthProvider[] = [];

interface LoginFormProps {
  callbackUrl?: string;
  oauthProviders?: OAuthProvider[];
  oauthError?: string;
  /** Self-hosted edition: no email code, no terms, an administrator resets passwords. */
  isCommunity?: boolean;
  /** Whether new accounts may be created (always true in cloud). */
  registrationOpen?: boolean;
  sessionExpired?: boolean;
  /** Arrived from a completed password reset. */
  passwordReset?: boolean;
  intent?: 'login' | 'register';
  /** Pre-fill the email step (used when re-login follows a session expiry). */
  prefillEmail?: string;
  /** Start on the TOTP step (an OAuth sign-in that still needs 2FA). */
  initialTwoFaChallenge?: TwoFactorChallengeData;
}

const validate: SignInValidator = (values) => {
  const result = loginSchema.safeParse(values);
  if (result.success) return null;
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const path = issue.path.join('.');
    if (path && !errors[path]) errors[path] = issue.message;
  }
  return errors;
};

const identify = async (email: string) => (await identifyEmailAction(email)).exists;

/**
 * Where a sign-in goes next. Navigation/parent-callback happens right where the result
 * comes back, not via a useEffect watching loginState: that effect pattern flashes the
 * pre-redirect UI for a frame and breaks the back button. Password and email code both
 * end here: the TOTP step when 2FA applies, the email-confirmation step when a password
 * meets an unconfirmed email.
 */
function useSignInHandoff(callbackUrl: string | undefined, initialTwoFaChallenge?: TwoFactorChallengeData | null) {
  const [twoFaChallenge, setTwoFaChallenge] = useState<TwoFactorChallengeData | null>(initialTwoFaChallenge ?? null);
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null);
  const router = useRouter();
  // Same hand-off after a community register that answers with a 2FA step.
  const handleTwoFactor = (data: LoginActionTwoFactorData, email?: string) => {
    if (data.requires_2fa_setup) router.push('/core/account?tab=2fa');
    else if (data.requires_2fa) setTwoFaChallenge({ ...data, callbackUrl, email });
  };
  const withTwoFactor =
    (
      action: (
        prev: FormState,
        formData: FormData,
      ) => Promise<FormState<LoginActionTwoFactorData | EmailVerificationRequired>>,
    ) =>
    async (prevState: FormState, formData: FormData) => {
      const result = await action(prevState, formData);
      const data = result.success ? result.data : undefined;
      if (data && 'verify_email' in data) setVerifyEmail(data.email);
      else if (data) handleTwoFactor(data, formData.get('email')?.toString());
      return result;
    };
  return { twoFaChallenge, setTwoFaChallenge, verifyEmail, setVerifyEmail, withTwoFactor, handleTwoFactor };
}

/** The banners above the form, in order. */
const loginNotices = ({ passwordReset, sessionExpired, oauthError }: Pick<LoginFormProps, 'passwordReset' | 'sessionExpired' | 'oauthError'>) =>
  [
    passwordReset ? 'Password updated. Sign in with your new password.' : null,
    sessionExpired ? 'Your session has expired. Please log in again.' : null,
    oauthError ?? null,
  ].filter((notice): notice is string => Boolean(notice));

export default function LoginForm({
  callbackUrl,
  oauthProviders: rawProviders = EMPTY_OAUTH_PROVIDERS,
  oauthError,
  isCommunity = false,
  registrationOpen = true,
  sessionExpired,
  passwordReset,
  intent = 'login',
  prefillEmail,
  initialTwoFaChallenge,
}: LoginFormProps) {
  const { twoFaChallenge, setTwoFaChallenge, verifyEmail, setVerifyEmail, withTwoFactor, handleTwoFactor } =
    useSignInHandoff(callbackUrl, initialTwoFaChallenge);
  const oauthProviders = labelProviders(rawProviders);
  const isRegister = intent === 'register';
  const handleLogin = withTwoFactor(loginAction);
  const handleEmailCode = withTwoFactor(verifyOtpLoginAction);
  const handleVerifyEmail = withTwoFactor(verifyEmailAction);

  if (twoFaChallenge?.requires_2fa) {
    return (
      <TotpVerifyStep
        partialToken={twoFaChallenge.partial_token}
        redirectTo={twoFaChallenge.callbackUrl}
        email={twoFaChallenge.email}
        onBack={() => setTwoFaChallenge(null)}
      />
    );
  }

  if (verifyEmail) {
    return (
      <VerifyEmailStep
        email={verifyEmail}
        verifyAction={handleVerifyEmail}
        callbackUrl={callbackUrl}
        onBack={() => setVerifyEmail(null)}
      />
    );
  }

  const notices = loginNotices({ passwordReset, sessionExpired, oauthError });

  return (
    <>
    <SignInFlow
      providers={oauthProviders}
      onProviderSelect={handleOAuthLogin}
      providersNote={isCommunity ? undefined : <OAuthTermsNote />}
      notices={notices}
      prefillEmail={prefillEmail}
      hiddenFields={callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      passwordAction={handleLogin}
      validate={validate}
      // Community with registration closed still asks, to say so for an unknown email.
      identify={registrationOpen || isCommunity ? identify : undefined}
      passwordNote={
        isCommunity ? (
          <p className="text-center text-xs text-content-muted">Forgot your password? Ask your administrator.</p>
        ) : undefined
      }
      renderRegister={
        registrationOpen || isCommunity
          ? (email, onBack) =>
              !registrationOpen ? (
                <RegistrationClosed onBack={onBack} />
              ) : (
                <RegisterStep
                email={email}
                callbackUrl={callbackUrl}
                oauthProviders={oauthProviders}
                onBack={onBack}
                onVerificationRequired={setVerifyEmail}
                onTwoFactor={(data) => handleTwoFactor(data, email)}
                isCommunity={isCommunity}
                intent={intent}
              />
              )
          : undefined
      }
      emailCode={
        env.NEXT_PUBLIC_OTP_AUTH_ENABLED && !isCommunity
          ? (email) => (
              <EmailCodeForm
                email={email}
                sendAction={sendOtpAction}
                verifyAction={handleEmailCode}
                hiddenFields={callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
              />
            )
          : undefined
      }
      headings={{ email: isRegister ? 'Create your account' : 'Sign in or create account' }}
    />
    </>
  );
}
