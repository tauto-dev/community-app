'use client';

import type { ReactNode } from 'react';
import { Group, Text } from '@mantine/core';
import { HiOutlineInformationCircle } from 'react-icons/hi';
import { HiOutlineShieldCheck } from 'react-icons/hi2';
import type { IconType } from 'react-icons';

type NoticeVariant = 'neutral' | 'violet' | 'orange';

const VARIANT_STYLES: Record<NoticeVariant, { bg: string; border: string; iconColor: string }> = {
  neutral: {
    bg: 'var(--bg-surface-2)',
    border: '1px solid var(--border-default)',
    iconColor: 'var(--text-muted)',
  },
  violet: {
    bg: 'var(--color-brand-50)',
    border: '1px solid var(--color-brand-200)',
    iconColor: 'var(--color-brand-500)',
  },
  orange: {
    bg: 'var(--color-status-pending-bg)',
    border: '1px solid var(--color-status-pending-border)',
    iconColor: 'var(--color-status-pending)',
  },
};

const VARIANT_ICONS: Record<NoticeVariant, IconType> = {
  neutral: HiOutlineInformationCircle,
  violet: HiOutlineShieldCheck,
  orange: HiOutlineInformationCircle,
};

interface CardInfoNoticeProps {
  children: ReactNode;
  variant?: NoticeVariant;
  icon?: IconType;
}

export function CardInfoNotice({ children, variant = 'neutral', icon }: CardInfoNoticeProps) {
  const styles = VARIANT_STYLES[variant];
  const Icon = icon ?? VARIANT_ICONS[variant];

  return (
    <Group
      gap={6}
      wrap="nowrap"
      align="flex-start"
      mb="xs"
      p="xs"
      style={{
        borderRadius: 6,
        background: styles.bg,
        border: styles.border,
      }}
    >
      <Icon
        size={14}
        style={{ color: styles.iconColor, flexShrink: 0, marginTop: 1 }}
      />
      <Text size="xs" c="dimmed" lh={1.5}>
        {children}
      </Text>
    </Group>
  );
}
