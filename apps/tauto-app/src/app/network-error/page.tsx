"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function NetworkError() {
  const router = useRouter();
  const canGoBackRef = useRef(false);
  const [namespace, setNamespace] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const returnToRef = useRef<string | null>(null);
  const referrerPathRef = useRef<string | null>(null);

  useEffect(() => {
    canGoBackRef.current = window.history.length > 1;
    const params = new URLSearchParams(window.location.search);
    setNamespace(params.get('namespace'));
    setError(params.get('error'));
    returnToRef.current = params.get('returnTo');
    try {
      const referrer = document.referrer;
      if (!referrer) return;
      const refUrl = new URL(referrer);
      const sameOrigin = refUrl.origin === window.location.origin;
      const validPath = refUrl.pathname !== '/network-error';
      if (sameOrigin && validPath) {
        const pathWithQuery = `${refUrl.pathname}${refUrl.search}${refUrl.hash}`;
        referrerPathRef.current = pathWithQuery;
      }
    } catch {
      referrerPathRef.current = null;
    }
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

  const handleRetry = () => {
    const returnTo = returnToRef.current;
    // Browsers read "\" as "/" and drop tabs/newlines, so "/\evil.com"
    // would leave the site: only a plain same-site path is followed.
    const safeReturnTo =
      returnTo && /^\/(?![/\\])[^\\\x00-\x1f]*$/.test(returnTo) ? returnTo : null;
    if (safeReturnTo) {
      router.push(safeReturnTo);
      return;
    }
    if (referrerPathRef.current) {
      router.push(referrerPathRef.current);
      return;
    }
    if (namespace) {
      router.push(`/core/${namespace}`);
      return;
    }
    if (canGoBackRef.current) {
      router.back();
      return;
    }
    router.push('/core');
  };

  return (
    <>
      <main className="grid min-h-screen place-items-center px-6 py-24 sm:py-32 lg:px-8">
        <div className="text-center">
          <p className="text-base font-semibold text-orange-600 dark:text-orange-400">Network Error</p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-content-primary dark:text-white sm:text-5xl">
            Connection Failed
          </h1>
          <p className="mt-6 text-base leading-7 text-content-secondary">
            {error ? error : "Unable to connect to the server. Please check your internet connection and try again."}
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <button
              type="button"
              onClick={handleRetry}
              className="rounded-md bg-brand-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={handleGoBack}
              className="text-sm font-semibold text-content-primary hover:text-content-secondary"
            >
              {namespace ? `Back to ${namespace}` : 'Go back'}
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
