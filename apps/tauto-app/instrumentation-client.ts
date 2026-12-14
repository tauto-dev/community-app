import * as Sentry from '@sentry/browser';
import { stampOtelTrace } from '@/lib/telemetry/sentry-before-send';
import { initClientTelemetry } from '@/lib/telemetry/client';

/**
 * Next.js client instrumentation hook — runs once in the browser before
 * hydration, earlier than any component effect. Bootstraps the browser
 * telemetry pieces:
 *   - GlitchTip error tracking (this file)
 *   - the OTel Web SDK (lib/telemetry/client.ts) — no-op unless
 *     NEXT_PUBLIC_OTEL_EXPORTER_OTLP_ENDPOINT is set
 */
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  sendDefaultPii: false,
  beforeSend: stampOtelTrace,
});

initClientTelemetry();
