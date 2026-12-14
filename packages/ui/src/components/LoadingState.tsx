'use client';

import { Loader, Text, Stack } from '@mantine/core';

interface LoadingStateProps {
  message?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  compact?: boolean;
}

export function LoadingState({
  message,
  size = 'md',
  compact = false,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      className={[
        'flex flex-col items-center justify-center',
        compact ? 'py-8' : 'min-h-[50vh]',
      ].join(' ')}
    >
      <Stack align="center" gap="sm">
        <Loader size={size} type="dots" />
        {message ? (
          <Text size="sm" style={{ color: 'var(--text-muted)' }}>
            {message}
          </Text>
        ) : (
          <span className="sr-only">Loading</span>
        )}
      </Stack>
    </div>
  );
}

export function InlineLoader({ size = 'sm' }: { size?: 'xs' | 'sm' | 'md' }) {
  return (
    <span role="status" className="inline-flex">
      <Loader size={size} type="dots" />
      <span className="sr-only">Loading</span>
    </span>
  );
}

/**
 * Spinner for action feedback (mutations, saves, deletes).
 * Use instead of skeletons for user-triggered operations.
 */
export function ActionSpinner({
  message,
  size = 'sm',
}: {
  message?: string;
  size?: 'xs' | 'sm' | 'md';
}) {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <Loader size={size} type="oval" />
      {message ? (
        <Text size="xs" c="dimmed">
          {message}
        </Text>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </span>
  );
}

