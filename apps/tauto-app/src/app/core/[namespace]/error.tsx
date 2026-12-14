/**
 * Namespace Error Page
 * Catches errors in namespace-scoped pages (projects, hosts, plays, etc.).
 */

'use client';

import { RouteError } from '@/components/ui/feedback/RouteError';

export default function NamespaceError({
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
      logLabel="namespace error boundary"
      description="An error occurred while loading this namespace page. Please try again or go back to the dashboard."
    />
  );
}
