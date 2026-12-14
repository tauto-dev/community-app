// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { context, defaultTextMapSetter, trace, TraceFlags } from '@opentelemetry/api';
import { TraceState } from '@opentelemetry/core';
import type { Span } from '@opentelemetry/sdk-trace-base';
import { stripFetchSpanQuery, validTraceContext } from './server';

describe('validTraceContext', () => {
  it('forwards only W3C-valid tracestate members (drops Sentry internals)', () => {
    const spanContext = {
      traceId: '0af7651916cd43dd8448eb211c80319c',
      spanId: 'b7ad6b7169203331',
      traceFlags: TraceFlags.SAMPLED,
      traceState: new TraceState('vendor=ok').set('sentry.sampled_not_recording', '1'),
    };
    const headers: Record<string, string> = {};
    validTraceContext.inject(trace.setSpanContext(context.active(), spanContext), headers, defaultTextMapSetter);

    expect(headers.traceparent).toBe('00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01');
    expect(headers.tracestate).toBe('vendor=ok');
  });
});

function spanNamed(name: string) {
  const span = { name, updateName(next: string) { span.name = next; return span; } };
  return span;
}

describe('stripFetchSpanQuery', () => {
  it('drops the query string from fetch span names', () => {
    const span = spanNamed('fetch GET http://localhost:5001/api/v1/hosts?namespace=admin&page=2');
    stripFetchSpanQuery.onStart(span as unknown as Span, undefined as never);
    expect(span.name).toBe('fetch GET http://localhost:5001/api/v1/hosts');
  });

  it('leaves other spans alone', () => {
    const span = spanNamed('GET /core/[namespace]/hosts?x=1');
    stripFetchSpanQuery.onStart(span as unknown as Span, undefined as never);
    expect(span.name).toBe('GET /core/[namespace]/hosts?x=1');
  });
});
