'use client';

import { AnimatePresence, m } from 'framer-motion';
import { Button, PasswordInput, Stack, Text } from '@mantine/core';
import { HiOutlineLockClosed } from 'react-icons/hi';
import {
  PasswordStrengthIndicator,
  MAX_PASSWORD_LENGTH,
  FormSection,
} from '@/components/ui';
import { charCount, INPUT_WRAPPER_ORDER } from '@/lib/validation/field-limits';

function truncateToMaxBytes(s: string, maxBytes: number) {
  const encoder = new TextEncoder();
  if (encoder.encode(s).length <= maxBytes) return s;
  let lo = 0;
  let hi = s.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const sub = s.slice(0, mid);
    if (encoder.encode(sub).length <= maxBytes) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return s.slice(0, lo);
}

export function RegisterPasswordFields({
  passwordValue,
  onPasswordChange,
  confirmPasswordValue,
  onConfirmPasswordChange,
  passwordError,
  confirmPasswordError,
  withinBcryptLimit,
  onTruncateAndSubmit,
}: {
  passwordValue: string;
  onPasswordChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  confirmPasswordValue: string;
  onConfirmPasswordChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  passwordError?: string;
  confirmPasswordError?: string;
  withinBcryptLimit: boolean;
  onTruncateAndSubmit: (truncated: string) => void;
}) {
  const hasPassword = passwordValue.length > 0;

  return (
    <FormSection
      title="Password (optional)"
      icon={<HiOutlineLockClosed size={18} />}
      iconClassName="text-blue-600 dark:text-blue-400"
      gradient={FormSection.SECONDARY_GRADIENT}
      p="sm"
    >
      <Stack gap="xs">
        <Text size="xs" c="dimmed">
          <strong>Skip this step</strong> if you prefer to sign in using social login or email codes. You can always add a password later.
        </Text>
        <PasswordInput
          label="Password"
          name="password"
          placeholder="••••••••"
          leftSection={<HiOutlineLockClosed size={16} />}
          value={passwordValue}
          onChange={onPasswordChange}
          size="sm"
          maxLength={MAX_PASSWORD_LENGTH}
          description={charCount(passwordValue, MAX_PASSWORD_LENGTH)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ description: 'text-right' }}
          error={passwordError}
        />

        {/* Only show strength + confirm when a password has been started.
            height 0<->'auto' inside AnimatePresence is framer-motion's FLIP
            reveal pattern, not a layout thrash - the browser measures once. */}
        <AnimatePresence initial={false}>
          {hasPassword && (
            <m.div
              key="pw-extras"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              style={{ overflow: 'hidden' }}
            >
              <Stack gap="xs">
                <PasswordStrengthIndicator password={passwordValue} />
                <PasswordInput
                  label="Confirm password"
                  name="confirmPassword"
                  placeholder="••••••••"
                  leftSection={<HiOutlineLockClosed size={16} />}
                  value={confirmPasswordValue}
                  onChange={onConfirmPasswordChange}
                  size="sm"
                  maxLength={MAX_PASSWORD_LENGTH}
                  description={charCount(confirmPasswordValue, MAX_PASSWORD_LENGTH)}
                  inputWrapperOrder={INPUT_WRAPPER_ORDER}
                  classNames={{ description: 'text-right' }}
                  error={confirmPasswordError}
                />

                {!withinBcryptLimit && (
                  <>
                    <Text c="red.7" size="xs" role="alert">
                      Password is too long for server hashing (max 72 bytes). Please shorten it or truncate before submitting.
                    </Text>
                    <div>
                      <Button
                        variant="subtle"
                        color="gray"
                        size="xs"
                        onClick={() => onTruncateAndSubmit(truncateToMaxBytes(passwordValue, 72))}
                      >
                        Truncate to 72 bytes and submit
                      </Button>
                    </div>
                  </>
                )}
              </Stack>
            </m.div>
          )}
        </AnimatePresence>
      </Stack>
    </FormSection>
  );
}
