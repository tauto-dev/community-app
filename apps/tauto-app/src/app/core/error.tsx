/**
 * Core Section Error Page
 * Catches errors in authenticated core pages (namespace list, account, etc.).
 */

'use client';

import { RouteError } from '@/components/ui/feedback/RouteError';

export default function CoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      error={error}
      reset={reset}
      logLabel="core error boundary"
      description="An error occurred while loading this page. This could be a temporary issue — please try again."
    />
  );
}
