'use client';

import { Group, Paper, type PaperProps, Stack, Text } from '@mantine/core';
import type { ReactNode } from 'react';

export interface FormSectionProps extends Omit<PaperProps, 'children'> {
  /** Section title displayed next to the icon */
  title: string;
  /** Icon rendered at 20px before the title */
  icon: ReactNode;
  /** Tailwind class for the icon color, e.g. "text-brand-600 dark:text-brand-400" */
  iconClassName?: string;
  /** Gradient classes for the Paper background */
  gradient?: string;
  children: ReactNode;
}

const DEFAULT_GRADIENT = 'bg-[image:var(--gradient-form-primary)]';
const SECONDARY_GRADIENT = 'bg-[image:var(--gradient-form-secondary)]';

export function FormSection({
  title,
  icon,
  iconClassName = 'text-brand-600 dark:text-brand-400',
  gradient = DEFAULT_GRADIENT,
  children,
  className,
  ...paperProps
}: FormSectionProps) {
  return (
    <Paper
      p="md"
      radius="md"
      withBorder
      className={`${gradient}${className ? ` ${className}` : ''}`}
      {...paperProps}
    >
      <Stack gap="sm">
        <Group gap="xs">
          <span className={iconClassName}>{icon}</span>
          <Text size="sm" fw={600} c="dimmed">
            {title}
          </Text>
        </Group>
        {children}
      </Stack>
    </Paper>
  );
}

FormSection.GRADIENT = DEFAULT_GRADIENT;
FormSection.SECONDARY_GRADIENT = SECONDARY_GRADIENT;
