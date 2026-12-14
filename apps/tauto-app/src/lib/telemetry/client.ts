'use client';

/**
 * Browser OTel Web SDK bootstrap — the client half of the trace that
 * `src/proxy.ts` already continues server-side (see the comment there on
 * why the middleware's traceparent fabrication stays).
 *
 * Auto-instruments fetch/XHR/document-load so spans exist for what the Web
 * SDK can actually see: client-side fetches to this Next.js server (Server
 * Actions, route handlers) and the page's own load timing. It does not and
 * cannot instrument the server -> API leg (root/tenant/billing) — that
 * continues to be `proxy.ts` + `fetchAPI`'s job, unchanged.
 *
 * No-op, and never imports the OTel packages, when
 * NEXT_PUBLIC_OTEL_EXPORTER_OTLP_ENDPOINT is unset — mirrors the API's
 * zero-overhead-when-disabled telemetry contract
 * (shared/observability/telemetry.py's METRICS_ENABLED/OTEL_EXPORTER_OTLP_ENDPOINT gates).
 */

let initialized = false;

export function initClientTelemetry(): void {
  if (initialized) return;

  const endpoint = process.env.NEXT_PUBLIC_OTEL_EXPORTER_OTLP_ENDPOINT;
  if (!endpoint) return;

  initialized = true;
  void import('./setup')
    .then(({ setupWebTracing }) => {
      setupWebTracing(endpoint);
      // clientLogger may not be wired to anywhere visible yet this early in
      // the boot sequence; a console line here is the one honest signal
      // that setup actually ran.
      console.info('[otel] web tracing initialised ->', endpoint);
    })
    .catch((error: unknown) => {
      // Without this, a failure here (a bad import, a construction error)
      // was a silently swallowed promise rejection — traces just never
      // appeared, with nothing in the console pointing at why.
      console.error('[otel] web tracing setup failed:', error);
    });
}
