'use client';

import { Alert, Button, Group, Text } from '@mantine/core';
import { HiOutlineExclamationCircle } from 'react-icons/hi';

interface AnalyticsLoadErrorProps {
  onRetry: () => void;
  /** True while the retry is in flight. */
  retrying?: boolean;
}

/**
 * Shown when an analytics fetch failed. Deliberately not the empty state:
 * "no runs yet" and "the server did not answer" call for different actions.
 */
export function AnalyticsLoadError({ onRetry, retrying }: AnalyticsLoadErrorProps) {
  return (
    <Alert
      color="red"
      variant="light"
      title="Could not load this data"
      icon={<HiOutlineExclamationCircle size={18} aria-hidden />}
    >
      <Group justify="space-between" align="center" gap="sm">
        <Text size="sm">The request failed. Your runs are not affected.</Text>
        <Button size="xs" variant="light" color="red" onClick={onRetry} loading={retrying}>
          Retry
        </Button>
      </Group>
    </Alert>
  );
}
