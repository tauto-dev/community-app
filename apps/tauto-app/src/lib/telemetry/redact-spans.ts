import type { ExportResult } from '@opentelemetry/core';
import type { ReadableSpan, SpanExporter } from '@opentelemetry/sdk-trace-base';
import { redactSecretPath } from '@/lib/redact-secret-path';

/**
 * Instrumentations record the full URL (`url.full`, `http.url`, `http.target`,
 * the span name…) and invite/reset links carry a secret token in it. Redact
 * every string attribute and the name right before export, whichever
 * instrumentation wrote them.
 */
export function redactSpan(span: ReadableSpan): void {
  const attributes = span.attributes as Record<string, unknown>;
  for (const [key, value] of Object.entries(attributes)) {
    if (typeof value === 'string') attributes[key] = redactSecretPath(value);
  }
  (span as { name: string }).name = redactSecretPath(span.name);
}

export function redactingExporter(inner: SpanExporter): SpanExporter {
  return {
    export(spans: ReadableSpan[], done: (result: ExportResult) => void) {
      spans.forEach(redactSpan);
      inner.export(spans, done);
    },
    shutdown: () => inner.shutdown(),
    forceFlush: () => inner.forceFlush?.() ?? Promise.resolve(),
  };
}
