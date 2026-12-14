/**
 * Dev-only error detail panel.
 * Single guard for every error boundary: raw React errors and stacks must never
 * reach users in a production build.
 */

'use client';

export function ErrorDetails({ error }: { error?: (Error & { digest?: string }) | null }) {
  if (process.env.NODE_ENV !== 'development' || !error?.message) return null;

  return (
    <div className="mt-4 w-full max-w-xl mx-auto rounded-md bg-surface-2 border border-line px-4 py-3 text-left">
      <p className="text-sm font-mono text-content-primary whitespace-pre-wrap break-all">
        {error.message}
      </p>
      {error.stack && (
        <p className="mt-2 text-xs font-mono text-content-muted whitespace-pre-wrap break-all">
          {error.stack}
        </p>
      )}
    </div>
  );
}
