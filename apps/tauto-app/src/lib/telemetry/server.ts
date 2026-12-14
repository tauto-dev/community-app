/**
 * Next.js server (Node runtime) OTel bootstrap — traces, metrics and logs
 * over OTLP/HTTP, the server half of `client.ts`'s browser tracing.
 *
 * Loaded from instrumentation.ts only when OTEL_EXPORTER_OTLP_ENDPOINT is
 * set — same on/off-by-presence contract as the API's
 * shared/observability/telemetry.py.
 *
 *   - traces:  Next.js's own request/render spans + outbound fetch spans,
 *              with W3C context propagated to root/tenant (+ any other `*_API_URL`) only
 *   - metrics: Node runtime (event loop, heap, GC); request RED metrics come
 *              from Tempo's span-metrics generator off the traces above
 *   - logs:    pino records, trace-correlated, via the pino instrumentation
 */

import { registerOTel, OTLPHttpProtoTraceExporter } from '@vercel/otel';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { BatchLogRecordProcessor } from '@opentelemetry/sdk-logs';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { PinoInstrumentation } from '@opentelemetry/instrumentation-pino';
import { RuntimeNodeInstrumentation } from '@opentelemetry/instrumentation-runtime-node';
import type { TextMapPropagator } from '@opentelemetry/api';
import { W3CTraceContextPropagator } from '@opentelemetry/core';
import type { Span, SpanProcessor } from '@opentelemetry/sdk-trace-base';
import { env } from '@/config/env';
import { SERVICE_NAME } from '../logger/constants';
import { redactingExporter } from './redact-spans';

/**
 * Next.js and @vercel/otel name fetch spans `fetch GET <full url>`, and Tempo
 * turns span names into metric labels — so every page/search/sort query
 * string minted a new series. Keep method + URL without the query.
 */
export const stripFetchSpanQuery: SpanProcessor = {
  onStart(span: Span) {
    if (span.name.startsWith('fetch ') && span.name.includes('?')) {
      span.updateName(span.name.split('?')[0] ?? span.name);
    }
  },
  onEnd() {},
  forceFlush: () => Promise.resolve(),
  shutdown: () => Promise.resolve(),
};

// W3C trace-context tracestate member grammar (key=value).
const W3C_KEY = /^(?:[a-z][_0-9a-z\-*/]{0,255}|[a-z0-9][_0-9a-z\-*/]{0,240}@[a-z][_0-9a-z\-*/]{0,13})$/;
const W3C_VALUE = /^[\x20-\x2b\x2d-\x3c\x3e-\x7e]{0,255}[\x21-\x2b\x2d-\x3c\x3e-\x7e]$/;

function validMembers(tracestate: string): string {
  return tracestate
    .split(',')
    .map((member) => member.trim())
    .filter((member) => {
      const eq = member.indexOf('=');
      return eq > 0 && W3C_KEY.test(member.slice(0, eq)) && W3C_VALUE.test(member.slice(eq + 1));
    })
    .join(',');
}

/**
 * W3C trace-context propagation that forwards only spec-valid tracestate
 * members. Sentry stamps its own entries (`sentry.dsc`,
 * `sentry.sampled_not_recording`) on span contexts it continues; `.` is not
 * legal in a key, so the APIs' OTel parser logged a warning per request.
 */
const traceContext = new W3CTraceContextPropagator();
export const validTraceContext: TextMapPropagator = {
  inject(ctx, carrier, setter) {
    traceContext.inject(ctx, carrier, {
      set(c, key, value) {
        if (key !== 'tracestate') return setter.set(c, key, value);
        const valid = validMembers(value);
        if (valid) setter.set(c, key, valid);
      },
    });
  },
  extract: (ctx, carrier, getter) => traceContext.extract(ctx, carrier, getter),
  fields: () => traceContext.fields(),
};

export function setupServerTelemetry(endpoint: string): void {
  const base = endpoint.replace(/\/$/, '');

  registerOTel({
    serviceName: SERVICE_NAME,
    attributes: { 'deployment.environment.name': env.NODE_ENV },
    traceExporter: redactingExporter(new OTLPHttpProtoTraceExporter({ url: `${base}/v1/traces` })),
    spanProcessors: [stripFetchSpanQuery, 'auto'], // 'auto' = batch export to traceExporter
    propagators: [validTraceContext, 'baggage'],
    metricReaders: [
      new PeriodicExportingMetricReader({
        exporter: new OTLPMetricExporter({ url: `${base}/v1/metrics` }),
        exportIntervalMillis: 30_000, // matches the API's OTLP metric interval
      }),
    ],
    logRecordProcessors: [
      new BatchLogRecordProcessor({ exporter: new OTLPLogExporter({ url: `${base}/v1/logs` }) }),
    ],
    instrumentations: ['fetch', new PinoInstrumentation(), new RuntimeNodeInstrumentation()],
    instrumentationConfig: {
      fetch: {
        // Never leak trace headers to third parties (Stripe, OAuth providers).
        propagateContextUrls: [
          env.ROOT_API_URL,
          env.TENANT_API_URL,
          // Any other first-party `*_API_URL` (the SaaS billing service).
          ...Object.entries(process.env).flatMap(([k, v]) => (k.endsWith('_API_URL') && v ? [v] : [])),
        ],
        // Skip our own exporter calls and Next.js's anonymous usage pings.
        ignoreUrls: [base, 'https://telemetry.nextjs.org'],
      },
    },
  });
}
