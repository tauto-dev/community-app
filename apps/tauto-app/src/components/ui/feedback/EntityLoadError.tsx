'use client';

import { Container, Paper, Stack, Text, Button, ThemeIcon } from '@mantine/core';
import { useRouter } from 'next/navigation';
import { HiOutlineExclamationCircle } from 'react-icons/hi';
import { ErrorDetails } from './ErrorDetails';

interface Props {
  /** The resource type that failed to load (e.g. "runs", "hosts") */
  resource: string;
  error?: Error;
}

/**
 * Rendered when an entity page's data fetch fails for a reason other than
 * a permission error (see ForbiddenResource for that case).
 *
 * A Client Component so retry can re-run the server render via
 * `router.refresh()` without the caller passing a function across the
 * Server→Client boundary — same shape as BillingUnavailable
 * (cloud/components/billing/BillingSectionStates.tsx).
 *
 * Server-render failures happen before a page's child ErrorBoundary can catch
 * them. Table polling instead retains its current rows on transient errors.
 */
export default function EntityLoadError({ resource, error }: Props) {
  const router = useRouter();

  return (
    <Container size="sm" className="py-16">
      <Paper withBorder radius="lg" p="xl">
        <Stack align="center" gap="lg">
          <ThemeIcon size={56} radius="xl" variant="light" color="orange">
            <HiOutlineExclamationCircle size={28} />
          </ThemeIcon>

          <Stack align="center" gap="xs">
            <Text size="xl" fw={700}>
              Couldn&apos;t load {resource}
            </Text>
            <Text c="dimmed" ta="center" size="sm" maw={400}>
              This page could not reach the server. Nothing has changed on your account — try
              again in a moment.
            </Text>
            <ErrorDetails error={error} />
          </Stack>

          <Button onClick={() => router.refresh()} variant="light" color="violet">
            Try again
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}
