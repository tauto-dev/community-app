'use client';

import { useActionState, useState, type ReactNode } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Button, Group, Paper, PasswordInput, Stack, Text, TextInput, ThemeIcon, UnstyledButton } from '@mantine/core';
import { HiOutlineArrowLeft, HiOutlineLockClosed, HiOutlineLogin, HiOutlineMail } from 'react-icons/hi';
import { HiOutlineDevicePhoneMobile } from 'react-icons/hi2';

import { initialFormResult, type FormAction } from '../account/types';
import { OAuthButtons, type OAuthProvider } from '../OAuthButtons';

type AuthMethod = 'password' | 'otp';

export type SignInValidator = (values: { email: string; password: string }) => Record<string, string> | null;

// Smooth crossfade for method switch (no slide — prevents layout jank)
const methodVariants = {
  enter: { opacity: 0, y: 6 },
  center: { opacity: 1, y: 0, transition: { duration: 0.18 } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.12 } },
};

const METHODS = [
  { method: 'password' as AuthMethod, icon: <HiOutlineLockClosed size={20} />, title: 'Password', desc: 'Sign in with your password' },
  { method: 'otp' as AuthMethod, icon: <HiOutlineDevicePhoneMobile size={20} />, title: 'Email code', desc: 'Get a one-time code by email' },
];

function MethodPicker({ active, onChange }: { active: AuthMethod; onChange: (method: AuthMethod) => void }) {
  return (
    <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: 'easeOut' }}>
      <Group gap="xs" grow>
        {METHODS.map(({ method, icon, title, desc }, index) => {
          const isActive = active === method;
          return (
            <m.div
              key={method}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 + index * 0.05, ease: 'easeOut' }}
            >
              <UnstyledButton
                onClick={() => onChange(method)}
                style={{
                  padding: '12px 10px',
                  borderRadius: 10,
                  border: isActive ? '2px solid var(--border-focus)' : '1.5px solid var(--border-default)',
                  backgroundColor: isActive ? 'var(--bg-accent-subtle)' : 'var(--bg-surface-2)',
                  textAlign: 'center',
                  transition:
                    'border-color 160ms cubic-bezier(0.25, 1, 0.5, 1), background-color 160ms cubic-bezier(0.25, 1, 0.5, 1)',
                  cursor: 'pointer',
                }}
                aria-pressed={isActive}
              >
                <ThemeIcon
                  variant={isActive ? 'light' : 'subtle'}
                  color={isActive ? undefined : 'gray'}
                  size="md"
                  radius="xl"
                  style={{ margin: '0 auto 6px' }}
                >
                  {icon}
                </ThemeIcon>
                <Text size="xs" fw={isActive ? 700 : 500} c={isActive ? 'var(--text-brand)' : undefined} lh={1.3}>
                  {title}
                </Text>
                <Text size="xs" c="dimmed" lh={1.3} mt={2}>
                  {desc}
                </Text>
              </UnstyledButton>
            </m.div>
          );
        })}
      </Group>
    </m.div>
  );
}

export interface SignInPasswordStepProps {
  email: string;
  providers: OAuthProvider[];
  onProviderSelect: (providerId: string) => void;
  hiddenFields?: ReactNode;
  passwordAction: FormAction;
  validate?: SignInValidator;
  /** The email-code form, when the app offers that method. */
  emailCode?: (email: string) => ReactNode;
  /** Small print under the password form's button (not shown on the email-code method). */
  passwordNote?: ReactNode;
  onBack: () => void;
}

/** Step 2: the email is known; password (or an emailed code). */
export function SignInPasswordStep({
  email,
  providers,
  onProviderSelect,
  hiddenFields,
  passwordAction,
  validate,
  emailCode,
  passwordNote,
  onBack,
}: SignInPasswordStepProps) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [password, setPassword] = useState('');
  const [activeMethod, setActiveMethod] = useState<AuthMethod>('password');
  const [loginState, formAction, isPending] = useActionState(passwordAction, initialFormResult);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const formData = new FormData(e.currentTarget);
    const errors = validate?.({
      email: formData.get('email')?.toString() || '',
      password: formData.get('password')?.toString() || '',
    });
    if (errors) {
      e.preventDefault();
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
  };

  // Shared email field (read-only display)
  const emailField = (
    <TextInput
      label="Email"
      value={email}
      autoComplete="username"
      readOnly
      size="sm"
      leftSection={<HiOutlineMail size={16} />}
      classNames={{ input: 'bg-surface cursor-default' }}
    />
  );

  const passwordForm = (
    <form action={formAction} onSubmit={handleSubmit}>
      <input type="hidden" name="email" value={email} />
      {hiddenFields}
      <Stack gap="sm">
        {emailField}
        <PasswordInput
          label="Password"
          name="password"
          placeholder="••••••••"
          leftSection={<HiOutlineLockClosed size={16} />}
          autoComplete="current-password"
          autoFocus
          required
          size="sm"
          value={password}
          onChange={(e) => setPassword(e.currentTarget.value)}
          error={fieldErrors.password}
        />

        {loginState.error && (
          <Paper p="sm" radius="md" className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <Text c="red" size="sm" role="alert">
              {loginState.error}
            </Text>
          </Paper>
        )}

        <Button
          type="submit"
          size="md"
          fullWidth
          loading={isPending}
          disabled={!password.trim() || isPending}
          leftSection={<HiOutlineLogin size={18} />}
        >
          Sign in
        </Button>
        {passwordNote}
      </Stack>
    </form>
  );

  const otpForm = emailCode && (
    <Stack gap="sm">
      {emailField}
      <Text size="sm" c="dimmed">
        We&apos;ll send a one-time login code to your email.
      </Text>
      {emailCode(email)}
    </Stack>
  );

  return (
    <Stack gap="sm">
      <OAuthButtons providers={providers} onSelect={onProviderSelect} />
      {emailCode && <MethodPicker active={activeMethod} onChange={setActiveMethod} />}
      {/* Crossfades between methods without layout shift */}
      <div style={{ position: 'relative' }}>
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={activeMethod} variants={methodVariants} initial="enter" animate="center" exit="exit">
            {activeMethod === 'otp' && otpForm ? otpForm : passwordForm}
          </m.div>
        </AnimatePresence>
      </div>
      <Button variant="subtle" color="gray" size="xs" leftSection={<HiOutlineArrowLeft size={14} />} onClick={onBack} mt="xs">
        Use a different email
      </Button>
    </Stack>
  );
}
