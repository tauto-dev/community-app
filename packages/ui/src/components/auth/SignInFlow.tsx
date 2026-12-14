/**
 * SignInFlow
 *
 * Identity-first sign-in (Google / Microsoft pattern), shared by the customer
 * app and the admin console.
 *
 * Flow:
 *   Step 1 — Email entry
 *   Step 2a — Sign in  (password; optional email-code method)
 *   Step 2b — Register (new email; only when the app provides `identify` and `renderRegister`)
 *
 * OAuth providers are shown above the divider on every step. The app owns
 * the actions and what follows them (2FA, redirects).
 */

'use client';

import { useState, useTransition, type ReactNode } from 'react';
import { AnimatePresence, LazyMotion, domAnimation, m } from 'framer-motion';
import { Button, Paper, Stack, Text, TextInput } from '@mantine/core';
import { HiOutlineArrowRight, HiOutlineMail } from 'react-icons/hi';

import { OAuthButtons, type OAuthProvider } from '../OAuthButtons';
import { SignInPasswordStep, type SignInPasswordStepProps } from './SignInPasswordStep';

type Step = 'email' | 'signin' | 'register';

const NO_PROVIDERS: OAuthProvider[] = [];

const DEFAULT_HEADINGS: Record<Step, string> = {
  email: 'Sign in or create account',
  signin: 'Welcome back',
  register: 'Create your account',
};

// ── Step slide animation ─────────────────────────────────────────────────────

const stepVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.22, ease: [0.25, 0.1, 0.25, 1] as const } },
  exit: (direction: number) => ({
    x: direction > 0 ? -40 : 40,
    opacity: 0,
    transition: { duration: 0.18, ease: [0.4, 0, 1, 1] as const },
  }),
};

export interface SignInFlowProps
  extends Pick<SignInPasswordStepProps, 'hiddenFields' | 'passwordAction' | 'validate' | 'emailCode' | 'passwordNote'> {
  providers?: OAuthProvider[];
  onProviderSelect: (providerId: string) => void;
  /** Amber notices above the email step (session expired, provider error...). */
  notices?: string[];
  prefillEmail?: string;
  /**
   * Whether an account exists for the email. Without it every email goes to
   * the password step, so the form never reveals which accounts exist.
   */
  identify?: (email: string) => Promise<boolean>;
  /** The register step, for an email `identify` does not know. */
  renderRegister?: (email: string, onBack: () => void) => ReactNode;
  headings?: Partial<Record<Step, string>>;
  /** Shown under the provider buttons on the email step, where a social
   * sign-in can create an account (e.g. the app's Terms agreement line). */
  providersNote?: ReactNode;
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <Paper p="sm" radius="md" className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
      <Text c="yellow" size="sm">
        {children}
      </Text>
    </Paper>
  );
}

function EmailStep({
  email,
  setEmail,
  isPending,
  onContinue,
  providers,
  onProviderSelect,
  notices,
  providersNote,
}: {
  email: string;
  setEmail: (v: string) => void;
  isPending: boolean;
  onContinue: (e: React.FormEvent) => void;
  providers: OAuthProvider[];
  onProviderSelect: (providerId: string) => void;
  notices: string[];
  providersNote?: ReactNode;
}) {
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  return (
    <Stack gap="sm">
      {notices.map((notice) => (
        <Notice key={notice}>{notice}</Notice>
      ))}

      <OAuthButtons providers={providers} onSelect={onProviderSelect} />
      {providers.length > 0 && providersNote}

      <form onSubmit={onContinue}>
        <Stack gap="sm">
          <TextInput
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="name@company.com"
            leftSection={<HiOutlineMail size={16} />}
            required
            size="sm"
            value={email}
            onChange={(e) => setEmail(e.currentTarget.value)}
            suppressHydrationWarning
          />
          <Button
            type="submit"
            size="md"
            loading={isPending}
            disabled={!isValidEmail || isPending}
            data-disabled={!isValidEmail || isPending}
            fullWidth
            rightSection={<HiOutlineArrowRight size={16} />}
          >
            Continue
          </Button>
        </Stack>
      </form>
    </Stack>
  );
}

export function SignInFlow({
  providers = NO_PROVIDERS,
  onProviderSelect,
  notices = [],
  prefillEmail,
  identify,
  renderRegister,
  headings,
  providersNote,
  ...passwordStep
}: SignInFlowProps) {
  const [step, setStep] = useState<Step>('email');
  const [direction, setDirection] = useState(1);
  const [email, setEmail] = useState(prefillEmail ?? '');
  const [isPending, startTransition] = useTransition();
  const titles = { ...DEFAULT_HEADINGS, ...headings };

  const handleEmailContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    startTransition(async () => {
      const exists = identify && renderRegister ? await identify(email.trim()) : true;
      setDirection(1);
      setStep(exists ? 'signin' : 'register');
    });
  };

  const handleBack = () => {
    setDirection(-1);
    setStep('email');
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <Stack gap="sm">
        {/* Dynamic heading */}
        <AnimatePresence mode="wait" initial={false}>
          <m.h2
            key={step}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.18 }}
            className="text-lg font-semibold text-center text-[var(--text-primary)]"
          >
            {titles[step]}
          </m.h2>
        </AnimatePresence>

        {/* Step content */}
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <m.div key={step} custom={direction} variants={stepVariants} initial="enter" animate="center" exit="exit">
            {step === 'email' && (
              <EmailStep
                email={email}
                setEmail={setEmail}
                isPending={isPending}
                onContinue={handleEmailContinue}
                providers={providers}
                onProviderSelect={onProviderSelect}
                notices={notices}
                providersNote={providersNote}
              />
            )}

            {step === 'signin' && (
              <SignInPasswordStep
                email={email}
                providers={providers}
                onProviderSelect={onProviderSelect}
                onBack={handleBack}
                {...passwordStep}
              />
            )}

            {step === 'register' && renderRegister?.(email, handleBack)}
          </m.div>
        </AnimatePresence>
      </Stack>
    </LazyMotion>
  );
}
