'use client';

const IGNORED_BOUNDARY_MESSAGES = new Set([
  'NEXT_DEVTOOLS_SIMULATED_ERROR',
  'Resource not found',
]);

const RECENT_BOUNDARY_ERRORS = new Map<string, number>();
const BOUNDARY_ERROR_DEDUPE_WINDOW_MS = 1_000;

type ClientBoundaryError = Error & { digest?: string };

function getBoundaryErrorFingerprint(error: ClientBoundaryError): string {
  return [error.name, error.message, error.digest ?? ''].join(':');
}

function isDuplicateBoundaryError(error: ClientBoundaryError): boolean {
  const now = Date.now();

  for (const [fingerprint, timestamp] of RECENT_BOUNDARY_ERRORS) {
    if (now - timestamp > BOUNDARY_ERROR_DEDUPE_WINDOW_MS) {
      RECENT_BOUNDARY_ERRORS.delete(fingerprint);
    }
  }

  const fingerprint = getBoundaryErrorFingerprint(error);
  const lastSeenAt = RECENT_BOUNDARY_ERRORS.get(fingerprint);
  RECENT_BOUNDARY_ERRORS.set(fingerprint, now);

  return lastSeenAt !== undefined && now - lastSeenAt <= BOUNDARY_ERROR_DEDUPE_WINDOW_MS;
}

export function shouldReportClientBoundaryError(error: ClientBoundaryError): boolean {
  if (IGNORED_BOUNDARY_MESSAGES.has(error.message)) {
    return false;
  }

  return !isDuplicateBoundaryError(error);
}
