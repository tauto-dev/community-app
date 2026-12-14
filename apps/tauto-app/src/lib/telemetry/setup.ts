/**
 * OTel Web SDK bootstrap — the heavy import, dynamically loaded from
 * `client.ts` only when telemetry is actually enabled, so the ~50 KB of
 * OTel packages never enter the bundle for a viewer with no collector
 * configured.
 */

import { WebTracerProvider, BatchSpanProcessor } from '@opentelemetry/sdk-trace-web';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { getWebAutoInstrumentations } from '@opentelemetry/auto-instrumentations-web';
import { ZoneContextManager } from '@opentelemetry/context-zone';
import { W3CTraceContextPropagator } from '@opentelemetry/core';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { SERVICE_NAME } from '../logger/constants';
import { redactingExporter } from './redact-spans';

export function setupWebTracing(endpoint: string): void {
  const provider = new WebTracerProvider({
    resource: resourceFromAttributes({ 'service.name': SERVICE_NAME }),
    spanProcessors: [
      new BatchSpanProcessor(
        redactingExporter(new OTLPTraceExporter({ url: `${endpoint.replace(/\/$/, '')}/v1/traces` })),
        // Ship spans while the page is still alive: an unload flush only
        // survives as a keepalive fetch, which Chrome caps at 64 KiB in flight.
        { scheduledDelayMillis: 1000 },
      ),
    ],
  });

  // The API's telemetry.py explicitly sets a W3C propagator because the OTel
  // SDK default is a no-op — same story here, same fix.
  provider.register({
    contextManager: new ZoneContextManager(),
    propagator: new W3CTraceContextPropagator(),
  });

  // BatchSpanProcessor holds spans up to 5 s and this SDK version no longer
  // flushes on page hide, so every full navigation (login redirect, hard
  // link) dropped that page's documentLoad/fetch spans. The OTLP fetch
  // transport uses `keepalive`, so a flush started here survives unload.
  const flush = () => void provider.forceFlush();
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });

  const sameOrigin = new RegExp(`^${window.location.origin}`);
  registerInstrumentations({
    instrumentations: [
      getWebAutoInstrumentations({
        '@opentelemetry/instrumentation-fetch': { propagateTraceHeaderCorsUrls: [sameOrigin] },
        '@opentelemetry/instrumentation-xml-http-request': {
          propagateTraceHeaderCorsUrls: [sameOrigin],
        },
      }),
    ],
  });
}
