/**
 * Global Error Page
 * Catches errors in the root layout itself.
 * Must define its own <html> and <body> tags since the root layout may have failed.
 */

'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/browser';
import { clientLogger } from '@/lib/logger/client';
import { shouldReportClientBoundaryError } from '@/lib/utils/errors';
import { SupportLink } from '@tauto/ui';
import { ErrorDetails } from '@/components/ui/feedback/ErrorDetails';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (!shouldReportClientBoundaryError(error)) return;

    clientLogger.fatal('global application error', {
      error: error.message,
      digest: error.digest,
    });
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="fr">
      <body className="bg-white text-content-primary">
        <main className="grid min-h-screen place-items-center px-6 py-24 sm:py-32 lg:px-8">
          <div className="text-center">
            <p className="text-base font-semibold text-red-600 dark:text-red-400">500</p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-content-primary dark:text-white sm:text-5xl">
              Application Error
            </h1>
            <p className="mt-6 text-base leading-7 text-content-secondary">
              A critical error occurred and the application could not recover automatically.
            </p>
            <ErrorDetails error={error} />
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <button
                type="button"
                onClick={() => reset()}
                className="rounded-md bg-brand-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => window.history.back()}
                className="text-sm font-semibold text-content-primary hover:text-content-secondary"
              >
                Go back <span aria-hidden="true">&rarr;</span>
              </button>
            </div>
            <SupportLink digest={error.digest} />
          </div>
        </main>
      </body>
    </html>
  );
}
