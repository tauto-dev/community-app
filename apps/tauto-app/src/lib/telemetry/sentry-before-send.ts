import { getActiveSpan, spanToJSON, type ErrorEvent } from '@sentry/core';
import { redactSecretPath } from '@/lib/redact-secret-path';

/**
 * Attach the currently active OTel trace/span id as tags — the same
 * cross-tool integration as the API's shared/observability/sentry.py::_stamp_otel_trace,
 * so a GlitchTip issue's trace id resolves in Grafana/Tempo without this SDK
 * doing any tracing of its own. Shared between sentry.server.config.ts and
 * the browser init (instrumentation-client.ts) so the runtimes stay identical.
 */
export function stampOtelTrace(event: ErrorEvent): ErrorEvent {
  redactEventUrls(event);
  const span = getActiveSpan();
  if (!span) return event;

  const { trace_id, span_id } = spanToJSON(span);
  event.tags = { ...event.tags, otel_trace_id: trace_id, otel_span_id: span_id };
  return event;
}

/** Invite and reset links carry a secret token in the path: strip it from every URL the event holds. */
function redactEventUrls(event: ErrorEvent): void {
  if (event.request?.url) event.request.url = redactSecretPath(event.request.url);
  if (event.transaction) event.transaction = redactSecretPath(event.transaction);
  for (const crumb of event.breadcrumbs ?? []) {
    const data = crumb.data;
    if (!data) continue;
    for (const key of ['url', 'from', 'to']) {
      if (typeof data[key] === 'string') data[key] = redactSecretPath(data[key]);
    }
  }
}
