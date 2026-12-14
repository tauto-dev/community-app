'use client';

import { Anchor, Group, Text } from '@mantine/core';
import { HiOutlineCheckCircle } from 'react-icons/hi';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { loginCallbackPath } from '@/lib/auth/redirect';
import {
  ROUTES,
  statusBadgeStyle,
  AUTH_REDIRECT_REASON,
  AUTH_REDIRECT_REASON_PARAM,
} from '@/config/constants';

export const SESSION_BANNER_HEIGHT = 40;

interface SessionExpiredBannerProps {
  variant?: 'expired' | 'restored';
}

export default function SessionExpiredBanner({ variant = 'expired' }: SessionExpiredBannerProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  if (variant === 'restored') {
    const style = statusBadgeStyle('success');
    return (
      <Group
        h={SESSION_BANNER_HEIGHT}
        px="md"
        gap={6}
        justify="center"
        role="status"
        aria-live="polite"
        style={{
          backgroundColor: style.color,
          color: 'var(--text-on-gradient)',
        }}
      >
        <HiOutlineCheckCircle size={18} aria-hidden />
        <Text size="sm" fw={500} style={{ color: 'inherit' }}>
          Session restored — you are logged back in.
        </Text>
      </Group>
    );
  }

  const style = statusBadgeStyle('pending');
  // Send the user back to the page they were on, query included, after re-login.
  const callbackUrl = loginCallbackPath(pathname, searchParams.toString());
  const loginHref = `${ROUTES.LOGIN}?callbackUrl=${encodeURIComponent(callbackUrl)}&${AUTH_REDIRECT_REASON_PARAM}=${AUTH_REDIRECT_REASON.SESSION_EXPIRED}`;

  return (
    <Group
      h={SESSION_BANNER_HEIGHT}
      px="md"
      gap={6}
      justify="center"
      role="alert"
      aria-live="polite"
      style={{
        backgroundColor: style.color,
        color: 'var(--text-on-gradient)',
      }}
    >
      <Text size="sm" fw={500} style={{ color: 'inherit' }}>
        Your session has expired. Please{' '}
        <Anchor
          component="button"
          type="button"
          onClick={() => router.push(loginHref)}
          fw={700}
          td="underline"
          style={{ color: 'inherit' }}
        >
          log in
        </Anchor>
        {' '}to continue.
      </Text>
    </Group>
  );
}
