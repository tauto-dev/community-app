import { captureException } from '@sentry/node';

/**
 * Next.js server instrumentation hook — runs once per runtime before any
 * other server code. Starts OTel (Node runtime only, and only when
 * OTEL_EXPORTER_OTLP_ENDPOINT is set) first, then loads the Sentry
 * (GlitchTip) config — Sentry must see OTel's provider already registered
 * so it skips installing its own (see sentry.server.config.ts).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { env } = await import('./src/config/env');
    const endpoint = env.OTEL_EXPORTER_OTLP_ENDPOINT;
    if (endpoint) {
      const { setupServerTelemetry } = await import('./src/lib/telemetry/server');
      setupServerTelemetry(endpoint);
    }
    await import('./sentry.server.config');
  }
}

// Reports errors from nested React Server Components that error.tsx/
// global-error.tsx (client boundaries) can't see — Next.js calls this
// itself on any such error. No-op while Sentry is not initialised (no DSN).
export function onRequestError(error: unknown) {
  captureException(error);
}
