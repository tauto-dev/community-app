'use client';

import type { Run } from '@/types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchRunSnapshot } from '@/server/actions/run-snapshot.actions';
import { refreshBillingDataAction } from '@/edition/run';
import { clientLogger } from '@/lib/logger/client';

export function useRunSnapshot(namespace: string, initialRun: Run, billingEnabled: boolean) {
  const scope = useMemo(() => ({
    namespace, initialRun, billingEnabled, active: false,
  }), [namespace, initialRun, billingEnabled]);
  const [snapshot, setSnapshot] = useState({ scope, run: initialRun });
  if (snapshot.scope !== scope) setSnapshot({ scope, run: initialRun });

  useEffect(() => {
    scope.active = true;
    return () => { scope.active = false; };
  }, [scope]);

  const flight = useRef<{
    scope: typeof scope;
    terminal: boolean;
    promise: Promise<void>;
  } | null>(null);

  const refreshRun = useCallback((isTerminal: boolean): Promise<void> => {
    if (!scope.active) return Promise.resolve();
    if (flight.current) {
      if (flight.current.scope === scope) flight.current.terminal ||= isTerminal;
      // A stale action cannot be cancelled. Keep admission closed until it
      // settles; the next log poll can request the current scope's snapshot.
      return flight.current.promise;
    }
    const current = { scope, terminal: isTerminal, promise: Promise.resolve() };
    flight.current = current;
    current.promise = (async () => {
      const fresh = await fetchRunSnapshot(namespace, initialRun.name);
      if (!scope.active) return;
      if (current.terminal && billingEnabled) {
        try {
          await refreshBillingDataAction(namespace);
        } catch (error) {
          if (scope.active) clientLogger.warn(
            'billing cache refresh failed after run completion', { error: String(error) },
          );
        }
      }
      if (scope.active) setSnapshot({ scope, run: fresh });
    })().finally(() => {
      if (flight.current === current) flight.current = null;
    });
    return current.promise;
  }, [scope, namespace, initialRun.name, billingEnabled]);

  return { run: snapshot.run, refreshRun };
}
