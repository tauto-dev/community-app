/**
 * Shared error boundary UI.
 *
 * Next.js `error.tsx` files must each be their own Client Component with the
 * `{ error, reset }` signature, but the markup is identical across them: each
 * route boundary is a thin wrapper that supplies its own copy (and does its
 * own error reporting; this component only renders).
 */

'use client';

import { useRouter } from 'next/navigation';
import { ErrorDetails } from './ErrorDetails';
import { SupportLink } from './SupportLink';

export interface RouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  /** Sentence shown under the heading, describing what failed to load. */
  description: string;
  /** Inside an app shell (sidebar, header): a section, not a full screen. */
  inline?: boolean;
  /** Print the server error digest, so an operator can find it in the logs. */
  showDigest?: boolean;
}

export function RouteError({ error, reset, description, inline = false, showDigest = false }: RouteErrorProps) {
  const router = useRouter();
  const Root = inline ? 'section' : 'main';

  return (
    <Root
      className={
        inline
          ? 'grid min-h-[50vh] place-items-center px-6 py-16'
          : 'grid min-h-screen place-items-center px-6 py-24 sm:py-32 lg:px-8'
      }
    >
      <div className="text-center">
        <p className="text-base font-semibold text-brand-600 dark:text-brand-400">Error</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-content-primary dark:text-white sm:text-5xl">
          Something went wrong
        </h1>
        <p className="mt-6 text-base leading-7 text-content-secondary">{description}</p>
        {showDigest && error.digest && (
          <p className="mt-2 text-sm text-content-muted">
            Reference <span className="font-mono">{error.digest}</span>
          </p>
        )}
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
            onClick={() => router.back()}
            className="text-sm font-semibold text-content-primary hover:text-content-secondary"
          >
            Go back <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
        <SupportLink digest={error.digest} />
      </div>
    </Root>
  );
}
