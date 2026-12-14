'use client';

import { useEffect } from 'react';
import { setLastNamespace } from '@/lib/utils/storage';

interface NamespaceTrackerProps {
  namespace: string;
}

/**
 * Persists the current namespace to both localStorage and a cookie.
 * - localStorage: used by client components (e.g. CorePageClient fallback)
 * - cookie: used by server components for immediate redirect on page load
 */
export default function NamespaceTracker({ namespace }: NamespaceTrackerProps) {
  useEffect(() => {
    if (namespace) {
      setLastNamespace(namespace);

      // Set a long-lived, non-httpOnly cookie readable by Server Components
      document.cookie = `last_namespace=${encodeURIComponent(namespace)};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`;
    }
  }, [namespace]);
  
  return null;
}
