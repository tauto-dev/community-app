"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function AccessDenied() {
  const router = useRouter();
  const canGoBackRef = useRef(false);
  const [namespace, setNamespace] = useState<string | null>(null);

  useEffect(() => {
    canGoBackRef.current = window.history.length > 1;
    setNamespace(new URLSearchParams(window.location.search).get('namespace'));
  }, []);

  const handleGoBack = () => {
    if (namespace) {
      router.push(`/core/${namespace}`);
    } else if (canGoBackRef.current) {
      router.back();
    } else {
      router.push("/core");
    }
  };

  return (
    <>
      <main className="grid min-h-screen place-items-center px-6 py-24 sm:py-32 lg:px-8">
        <div className="text-center">
          <p className="text-base font-semibold text-blue-600 dark:text-blue-400">404</p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-content-primary dark:text-white sm:text-5xl">
            Page not found
          </h1>
          <p className="mt-6 text-base leading-7 text-content-secondary">
            The page you are looking for does not exist or has been moved.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <button
              type="button"
              onClick={handleGoBack}
              className="rounded-md bg-brand-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              {namespace ? `Back to ${namespace}` : 'Go back'}
            </button>
            <button
              type="button"
              onClick={() => router.push('/')}
              className="text-sm font-semibold text-content-primary hover:text-content-secondary"
            >
              Go home <span aria-hidden="true">&rarr;</span>
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
