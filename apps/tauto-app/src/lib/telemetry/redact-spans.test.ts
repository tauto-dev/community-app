// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import type { ReadableSpan } from '@opentelemetry/sdk-trace-base';
import { redactingExporter } from './redact-spans';

describe('redactingExporter', () => {
  it('strips invite/reset tokens from span names and attributes before export', () => {
    const inner = { export: vi.fn(), shutdown: vi.fn(), forceFlush: vi.fn() };
    const span = {
      name: 'GET /authentication/invite/sekret1',
      attributes: {
        'url.full': 'https://app.test/authentication/reset/sekret2?x=1',
        'http.url': 'https://app.test/authentication/invite/sekret1',
        'http.status_code': 200,
      },
    } as unknown as ReadableSpan;

    redactingExporter(inner).export([span], () => {});

    const exported = JSON.stringify(inner.export.mock.calls[0]![0]);
    expect(exported).not.toContain('sekret');
    expect(span.attributes['url.full']).toBe('https://app.test/authentication/reset/[redacted]?x=1');
    expect(span.attributes['http.status_code']).toBe(200);
  });
});
