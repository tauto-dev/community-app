"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AccessDenied() {
  const router = useRouter();

  return (
    <>
      <main className="grid min-h-screen place-items-center px-6 py-24 sm:py-32 lg:px-8">
        <div className="text-center">
          <p className="text-base font-semibold text-red-600 dark:text-red-400">403</p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-content-primary dark:text-white sm:text-5xl">
            Access Denied
          </h1>
          <p className="mt-6 text-base leading-7 text-content-secondary">
            You don&apos;t have permission to access these resources. Please contact your namespace administrator.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-md bg-brand-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              Go back
            </button>
            <Link
              href="/core/namespaces"
              className="rounded-md bg-white px-3.5 py-2.5 text-sm font-semibold text-content-primary shadow-sm ring-1 ring-inset ring-line hover:bg-surface dark:bg-white/5 dark:text-white dark:ring-white/10 dark:hover:bg-white/10"
            >
              Select namespace
            </Link>
            <Link
              href="/core/account"
              className="rounded-md bg-white px-3.5 py-2.5 text-sm font-semibold text-content-primary shadow-sm ring-1 ring-inset ring-line hover:bg-surface dark:bg-white/5 dark:text-white dark:ring-white/10 dark:hover:bg-white/10"
            >
              Go to account
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
