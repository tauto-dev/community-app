/**
 * Namespace Not Found Page
 * Shown when a resource within a namespace is not found (notFound() called in server component).
 */

'use client';

import { useRouter } from 'next/navigation';

export default function NamespaceNotFound() {
  const router = useRouter();

  return (
    <main className="grid min-h-screen place-items-center px-6 py-24 sm:py-32 lg:px-8">
      <div className="text-center">
        <p className="text-base font-semibold text-blue-600 dark:text-blue-400">404</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-content-primary dark:text-white sm:text-5xl">
          Resource not found
        </h1>
        <p className="mt-6 text-base leading-7 text-content-secondary">
          The resource you are looking for does not exist or has been removed.
        </p>
        <div className="mt-10 flex items-center justify-center">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-md bg-brand-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            Go back
          </button>
        </div>
      </div>
    </main>
  );
}
