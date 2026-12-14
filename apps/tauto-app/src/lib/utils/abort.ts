/**
 * Merge a caller-provided abort signal with a timeout, so a fetch aborts on
 * whichever fires first. No server-only imports — safe for both server code
 * (fetcher.ts, route handlers) and 'use client' hooks (useRunLogs.ts).
 */
export function mergeAbortSignals(signal: AbortSignal | null | undefined, timeoutMs: number): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  if (!signal) return timeoutSignal;

  const anySignal = (AbortSignal as typeof AbortSignal & {
    any?: (signals: AbortSignal[]) => AbortSignal;
  }).any;
  if (anySignal) {
    return anySignal([signal, timeoutSignal]);
  }
  if (signal.aborted) {
    const controller = new AbortController();
    controller.abort(signal.reason);
    return controller.signal;
  }
  if (timeoutSignal.aborted) {
    const controller = new AbortController();
    controller.abort(timeoutSignal.reason);
    return controller.signal;
  }

  const controller = new AbortController();
  const relayAbort = (event: Event) => {
    const source = event.target as AbortSignal;
    controller.abort(source.reason);
  };

  signal.addEventListener('abort', relayAbort, { once: true });
  timeoutSignal.addEventListener('abort', relayAbort, { once: true });
  return controller.signal;
}
