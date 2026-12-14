'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getAppSession } from '@/server/actions/session-status.actions';
import { clientLogger } from '@/lib/logger/client';

const RESTORED_BANNER_MS = 3000;

/**
 * Detects an already-expired session on mount, on navigation, and when the
 * tab regains visibility (jwt_exp is httpOnly, so this must go through a
 * Server Action to check). When the session transitions from expired back to
 * valid (re-login), `restored` is true for a few seconds so the UI can show
 * a success banner.
 */
export function useSessionExpiryWatcher(): { expired: boolean; restored: boolean } {
  const [expired, setExpired] = useState(false);
  const [restored, setRestored] = useState(false);
  const checkingRef = useRef(false);
  const prevExpiredRef = useRef(false);
  const pathname = usePathname();

  useEffect(() => {
    const wasExpired = prevExpiredRef.current;
    prevExpiredRef.current = expired;
    if (wasExpired && !expired) {
      setRestored(true);
      const timer = setTimeout(() => setRestored(false), RESTORED_BANNER_MS);
      return () => clearTimeout(timer);
    }
  }, [expired]);

  const checkSession = useCallback(async () => {
    if (checkingRef.current) return;
    checkingRef.current = true;
    try {
      const app = await getAppSession();
      const isExpired =
        !app.isAuthenticated ||
        (typeof app.expiresAt === 'number' && app.expiresAt <= Date.now());
      setExpired(isExpired);
    } catch (err) {
      clientLogger.warn('session status check failed', {
        error: err instanceof Error ? err.message : String(err),
      });
    } finally {
      checkingRef.current = false;
    }
  }, []);

  // Re-check on mount and on every navigation so a re-login clears the banner.
  useEffect(() => {
    void checkSession();
  }, [pathname, checkSession]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      void checkSession();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [checkSession]);

  return { expired, restored };
}
