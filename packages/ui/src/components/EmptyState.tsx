'use client';

import { Text, Button, Stack } from '@mantine/core';
import { ReactNode } from 'react';
import { HiOutlineInbox } from 'react-icons/hi';

export interface EmptyStateProps {
  /** Shown above the title (decorative); an inbox by default, `null` for none. */
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  compact?: boolean;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center text-center',
        compact ? 'py-10 px-6' : 'py-20 px-8',
      ].join(' ')}
    >
      <Stack align="center" gap="md">
        {icon !== null && (
          <div style={{ color: 'var(--text-muted)' }} className="opacity-40" aria-hidden="true">
            {icon ?? <HiOutlineInbox size={compact ? 36 : 48} />}
          </div>
        )}

        <Stack align="center" gap={6}>
          <Text
            fw={600}
            size={compact ? 'sm' : 'md'}
            style={{ color: 'var(--text-secondary)' }}
          >
            {title}
          </Text>
          {description && (
            <Text
              size="sm"
              style={{ color: 'var(--text-muted)', maxWidth: '36ch' }}
            >
              {description}
            </Text>
          )}
        </Stack>

        {action && (
          <Button
            onClick={action.onClick}
            variant="light"
            size="sm"
            mt={4}
          >
            {action.label}
          </Button>
        )}
      </Stack>
    </div>
  );
}

