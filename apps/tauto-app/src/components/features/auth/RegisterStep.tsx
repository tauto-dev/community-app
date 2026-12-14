'use client';

import type { OAuthProvider } from '@tauto/ui';
import { useActionState, useRef, useState } from 'react';
import {
  TextInput,
  Button,
  Text,
  Stack,
  Checkbox,
  Paper,
} from '@mantine/core';
import { useInputState } from '@mantine/hooks';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  HiOutlineMail,
  HiOutlineUser,
  HiOutlineUserAdd,
  HiOutlineArrowLeft,
} from 'react-icons/hi';

import { registerAction, type TwoFactorChallengeData } from '@/server/actions/auth.actions';
import { initialFormState, type FormState } from '@/types/api.types';
import { registerSchema } from '@/lib/validation/schemas';
import { sanitizePostLoginRedirect } from '@/lib/auth/redirect';
import { zodResolver } from '@/lib/validation/schemas/resolver';
import { FormSection } from '@/components/ui';
import { passwordChecks } from '@/lib/validation/password-checks';
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from '@/lib/validation/field-limits';
import SocialLoginButtons from './SocialLoginButtons';
import { RegisterMethodPicker, type RegisterMethod } from './register-step/RegisterMethodPicker';
import { RegisterPasswordFields } from './register-step/RegisterPasswordFields';

// Opens in a new tab so the half-filled form survives; stopPropagation keeps
// a click on the link from toggling the checkbox it labels.
function LegalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener"
      className="text-brand-600 dark:text-brand-400 font-medium hover:underline"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {children}
    </Link>
  );
}

const otpInfo = (
  <Paper p="sm" radius="md" className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
    <Text size="xs" c="blue">
      We&apos;ll send a one-time code to your email to verify your account. You can add a password anytime.
    </Text>
  </Paper>
);

const validateRegisterForm = zodResolver(registerSchema);

/** Client-side errors for the register form; none means it may submit. */
function registerFormErrors(
  form: HTMLFormElement,
  { method, termsAccepted, withinBcryptLimit }: { method: RegisterMethod; termsAccepted: boolean; withinBcryptLimit: boolean },
): Record<string, string> {
  const rawValues: Record<string, unknown> = Object.fromEntries(new FormData(form).entries());
  rawValues.terms = termsAccepted;
  if (method === 'otp') {
    // A one-time code account has no password.
    rawValues.password = '';
    rawValues.confirmPassword = '';
  } else if (!withinBcryptLimit) {
    // The server hashes with bcrypt, which reads at most 72 bytes.
    return { password: 'Password is too long for server hashing (max 72 bytes).' };
  }
  return validateRegisterForm(rawValues);
}

/** The server's error for a field, else the client's. */
const fieldError = (state: FormState | undefined, client: Record<string, string>, key: string) =>
  state?.fieldErrors?.[key] || client[key];

/** The terms checkbox (SaaS only: community has no terms). */
function TermsConsent({ checked, onChange, error }: { checked: boolean; onChange: (checked: boolean) => void; error?: string }) {
  return (
    <Paper p="sm" radius="md" withBorder className="bg-surface dark:bg-surface-2">
      <div className="flex items-start gap-3">
        <Checkbox
          id="register-terms"
          name="terms"
          checked={checked}
          onChange={(e) => onChange(e.currentTarget.checked)}
          className="cursor-pointer"
          classNames={{ input: 'cursor-pointer' }}
          style={{ cursor: 'pointer', marginTop: 2 }}
          size="sm"
          aria-labelledby="register-terms-label"
        />

        <div id="register-terms-label" className="text-sm select-none">
          <span>I accept the{' '}</span>
          <LegalLink href="/legal/terms">Terms of Service</LegalLink>
          <span> and have read the{' '}</span>
          <LegalLink href="/legal/privacy">Privacy Policy</LegalLink>
        </div>
      </div>

      {error && (
        <Text c="red" size="xs" mt={4} role="alert">{error}</Text>
      )}
    </Paper>
  );
}

export function RegisterStep({
  email,
  callbackUrl,
  oauthProviders,
  onBack,
  onVerificationRequired,
  onTwoFactor,
  isCommunity = false,
}: {
  email: string;
  callbackUrl?: string;
  oauthProviders: OAuthProvider[];
  onBack: () => void;
  /** Account created: the API emailed a code to confirm the address. */
  onVerificationRequired: (email: string) => void;
  /** Community: the API answered with a 2FA step instead of a session. */
  onTwoFactor?: (data: TwoFactorChallengeData) => void;
  /** Community: no terms to accept. */
  isCommunity?: boolean;
  intent?: 'login' | 'register';
}) {
  const router = useRouter();
  // The next step is chosen where the result comes back, not in an effect.
  const handleRegister = async (prev: FormState, formData: FormData) => {
    const result = await registerAction(prev, formData);
    if (result.success && result.data) {
      const data = result.data;
      if ('verify_email' in data) onVerificationRequired(data.email);
      else if ('signed_in' in data) router.push(sanitizePostLoginRedirect(callbackUrl));
      else onTwoFactor?.(data);
    }
    return result;
  };
  const [registerState, formAction, isPending] = useActionState(handleRegister, initialFormState);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [nameValue, setNameValue] = useState('');
  const [passwordValue, setPasswordValue] = useInputState('');
  const [confirmPasswordValue, setConfirmPasswordValue] = useState('');
  const [isTermsChecked, setIsTermsChecked] = useState(false);
  const [registerMethod, setRegisterMethod] = useState<RegisterMethod>('password');
  const registerFormRef = useRef<HTMLFormElement | null>(null);

  const { withinBcryptLimit, canSubmit: canPasswordSubmit } = passwordChecks(
    passwordValue,
    confirmPasswordValue,
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const errors = registerFormErrors(e.currentTarget, {
      method: registerMethod,
      termsAccepted: isCommunity || isTermsChecked,
      withinBcryptLimit,
    });
    if (Object.keys(errors).length > 0) e.preventDefault();
    setClientErrors(errors);
  };

  const handleTruncateAndSubmit = (truncated: string) => {
    setPasswordValue(truncated);
    setTimeout(() => registerFormRef.current?.requestSubmit(), 0);
  };

  return (
    <Stack gap="sm">
      <SocialLoginButtons providers={oauthProviders} isCommunity={isCommunity} />

      {/* Community has no email: password is the only method. */}
      {!isCommunity && <RegisterMethodPicker value={registerMethod} onChange={setRegisterMethod} />}

      <form ref={registerFormRef} action={formAction} onSubmit={handleSubmit}>
        <input type="hidden" name="email" value={email} />
        {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}

        <Stack gap="sm">
          {/* Email (read-only) */}
          <TextInput
            label="Email"
            value={email}
            readOnly
            size="sm"
            leftSection={<HiOutlineMail size={16} />}
            classNames={{ input: 'bg-surface cursor-default' }}
          />

          <FormSection title="Account Information" icon={<HiOutlineUser size={18} />} p="sm">
            <TextInput
              label="Full name"
              name="name"
              type="text"
              placeholder="Your full name"
              leftSection={<HiOutlineUser size={16} />}
              autoFocus
              value={nameValue}
              onChange={(e) => setNameValue(e.currentTarget.value)}
              required
              size="sm"
              maxLength={FIELD_LIMITS.USER_NAME}
              description={charCount(nameValue, FIELD_LIMITS.USER_NAME)}
              inputWrapperOrder={INPUT_WRAPPER_ORDER}
              classNames={{ description: 'text-right' }}
              error={fieldError(registerState, clientErrors, 'name')}
            />
          </FormSection>

          {/* Conditional rendering based on method */}
          {registerMethod === 'password' ? (
            <RegisterPasswordFields
              passwordValue={passwordValue}
              onPasswordChange={setPasswordValue}
              confirmPasswordValue={confirmPasswordValue}
              onConfirmPasswordChange={(e) => setConfirmPasswordValue(e.currentTarget.value)}
              passwordError={fieldError(registerState, clientErrors, 'password')}
              confirmPasswordError={fieldError(registerState, clientErrors, 'confirmPassword')}
              withinBcryptLimit={withinBcryptLimit}
              onTruncateAndSubmit={handleTruncateAndSubmit}
            />
          ) : (
            otpInfo
          )}

          {/* The action's schema still wants terms=on; nothing is shown or asked. */}
          {isCommunity && <input type="hidden" name="terms" value="on" />}
          {!isCommunity && (
            <TermsConsent checked={isTermsChecked} onChange={setIsTermsChecked} error={clientErrors.terms} />
          )}

          {registerState?.error && (
            <Paper p="sm" radius="md" className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <Text c="red" size="sm" role="alert">{registerState.error}</Text>
            </Paper>
          )}

          <Button
            type="submit"
            color={registerMethod === 'password' && !canPasswordSubmit ? 'gray' : 'violet'}
            size="md"
            fullWidth
            loading={isPending}
            disabled={
              (!isCommunity && !isTermsChecked) || isPending || !nameValue.trim() ||
              (registerMethod === 'password' && !canPasswordSubmit)
            }
            leftSection={<HiOutlineUserAdd size={18} />}
          >
            Create account
          </Button>

          <Button
            variant="subtle"
            color="gray"
            size="xs"
            leftSection={<HiOutlineArrowLeft size={14} />}
            onClick={onBack}
          >
            Use a different email
          </Button>
        </Stack>
      </form>
    </Stack>
  );
}
