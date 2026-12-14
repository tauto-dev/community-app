'use client';

import { Group, ThemeIcon, Text, UnstyledButton } from '@mantine/core';
import { m } from 'framer-motion';
import { HiOutlineLockClosed } from 'react-icons/hi';
import { HiOutlineDevicePhoneMobile } from 'react-icons/hi2';

export type RegisterMethod = 'password' | 'otp';

const OPTIONS: Array<{ method: RegisterMethod; icon: React.ReactNode; title: string; desc: string }> = [
  {
    method: 'password',
    icon: <HiOutlineLockClosed size={20} />,
    title: 'Password',
    desc: 'Set a password for future logins',
  },
  {
    method: 'otp',
    icon: <HiOutlineDevicePhoneMobile size={20} />,
    title: 'Email code',
    desc: 'Verify with a one-time code',
  },
];

export function RegisterMethodPicker({
  value,
  onChange,
}: {
  value: RegisterMethod;
  onChange: (method: RegisterMethod) => void;
}) {
  return (
    <m.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <Group gap="xs" grow>
        {OPTIONS.map(({ method, icon, title, desc }, index) => {
          const isActive = value === method;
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
                  // Scheme-aware tokens: raw shades (violet-0, gray-0) stay light in dark mode.
                  border: isActive
                    ? '2px solid var(--border-focus)'
                    : '1.5px solid var(--border-default)',
                  backgroundColor: isActive
                    ? 'var(--bg-accent-subtle)'
                    : 'var(--bg-surface)',
                  textAlign: 'center',
                  transition: 'border-color 160ms cubic-bezier(0.25, 1, 0.5, 1), background-color 160ms cubic-bezier(0.25, 1, 0.5, 1)',
                  cursor: 'pointer',
                }}
                aria-pressed={isActive}
              >
                <ThemeIcon
                  variant={isActive ? 'light' : 'subtle'}
                  color={isActive ? 'violet' : 'gray'}
                  size="md"
                  radius="xl"
                  style={{ margin: '0 auto 6px' }}
                >
                  {icon}
                </ThemeIcon>
                <Text size="xs" fw={isActive ? 700 : 500} c={isActive ? 'violet' : undefined} lh={1.3}>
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
