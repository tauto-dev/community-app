'use client';

// The markup is shared with the admin console (packages/ui); reporting the
// error to this app's logger stays here.
import { useEffect } from 'react';
import { RouteError as SharedRouteError } from '@tauto/ui';
import { clientLogger } from '@/lib/logger/client';
import { shouldReportClientBoundaryError } from '@/lib/utils/errors';

interface RouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  /** Log line identifying which boundary caught the error. */
  logLabel: string;
  /** Sentence shown under the heading, describing what failed to load. */
  description: string;
}

export function RouteError({ error, reset, logLabel, description }: RouteErrorProps) {
  useEffect(() => {
    if (!shouldReportClientBoundaryError(error)) return;

    clientLogger.error(logLabel, {
      error: error.message,
      digest: error.digest,
    });
  }, [error, logLabel]);

  return <SharedRouteError error={error} reset={reset} description={description} />;
}
