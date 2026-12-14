import * as Sentry from '@sentry/node';
import { env } from '@/config/env';
import { stampOtelTrace } from '@/lib/telemetry/sentry-before-send';

/**
 * Server-side (Node runtime) error tracking — GlitchTip (Sentry-protocol
 * compatible). Loaded from instrumentation.ts's register() when
 * NEXT_RUNTIME === "nodejs".
 *
 * tracesSampleRate: 0 — mirrors the API's shared/observability/sentry.py:
 * OTel (lib/telemetry/client.ts in the browser, lib/telemetry/server.ts
 * here) is the trace source of truth, this SDK is errors only.
 * skipOpenTelemetrySetup when server OTel is on: otherwise Sentry registers
 * its own global tracer provider and fights lib/telemetry/server.ts for it.
 * Only the lean SDKs (@sentry/browser, @sentry/node): no
 * Next.js build plugin and no source-map upload, so @sentry/cli (FSL licence)
 * is not in the tree.
 */
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0,
  sendDefaultPii: false,
  skipOpenTelemetrySetup: Boolean(env.OTEL_EXPORTER_OTLP_ENDPOINT),
  beforeSend: stampOtelTrace,
});
