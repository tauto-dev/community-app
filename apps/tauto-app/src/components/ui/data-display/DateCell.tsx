'use client';

import { Text, Group, ThemeIcon, Tooltip, Avatar } from '@mantine/core';
import type { ReactNode } from 'react';
import { LocalTime } from './LocalTime';

const SHORT = { day: 'numeric', month: 'short', year: 'numeric' } as const;
const FULL = { ...SHORT, weekday: 'long', month: 'long', hour: '2-digit', minute: '2-digit' } as const;

interface DateCellProps {
  value: string;
  icon: ReactNode;
  color: string;
  emptyLabel?: string;
}

/** Reusable date cell with tooltip showing full datetime */
export function DateCell({ value, icon, color, emptyLabel = 'Not set' }: DateCellProps) {
  if (!value) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        {emptyLabel}
      </Text>
    );
  }

  return (
    <Tooltip
      label={<LocalTime value={value} locale="en-GB" options={FULL} />}
      withArrow
      position="top"
      transitionProps={{ transition: 'pop', duration: 200 }}
    >
      <Group gap="xs" wrap="nowrap">
        <ThemeIcon size="sm" variant="light" color={color} radius="xl">
          {icon}
        </ThemeIcon>
        <Text size="sm" c="dimmed">
          <LocalTime value={value} locale="en-GB" options={SHORT} />
        </Text>
      </Group>
    </Tooltip>
  );
}

interface UserCellProps {
  value: string;
  color?: string;
  emptyLabel?: string;
}

/** Reusable user avatar + name cell */
export function UserCell({ value, color = 'violet', emptyLabel = 'Not set' }: UserCellProps) {
  if (!value) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        {emptyLabel}
      </Text>
    );
  }

  return (
    <Group gap="xs" wrap="nowrap">
      <Avatar size="sm" radius="xl" color={color} variant="light" />
      <Text size="sm" fw={500}>
        {value}
      </Text>
    </Group>
  );
}
