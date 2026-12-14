// @vitest-environment node
import { beforeAll, describe, expect, it } from 'vitest';
import * as Sentry from '@sentry/node';
import type { ErrorEvent } from '@sentry/core';
import { stampOtelTrace } from './sentry-before-send';

describe('stampOtelTrace', () => {
  beforeAll(() => {
    Sentry.init({ dsn: undefined, tracesSampleRate: 0 });
  });

  it('attaches the active span trace/span id as tags', () => {
    Sentry.startSpan({ name: 'test-span' }, () => {
      const event = stampOtelTrace({} as ErrorEvent);

      expect(event.tags?.otel_trace_id).toHaveLength(32);
      expect(event.tags?.otel_span_id).toHaveLength(16);
    });
  });

  it('leaves the event untouched when there is no active span', () => {
    const event = stampOtelTrace({} as ErrorEvent);

    expect(event.tags).toBeUndefined();
  });

  it('preserves existing tags rather than replacing them', () => {
    Sentry.startSpan({ name: 'test-span' }, () => {
      const event = stampOtelTrace({
        tags: { existing: 'value' },
      } as unknown as ErrorEvent);

      expect(event.tags?.existing).toBe('value');
      expect(event.tags?.otel_trace_id).toHaveLength(32);
    });
  });

  it('redacts invite/reset tokens in the request url and breadcrumbs', () => {
    const event = stampOtelTrace({
      request: { url: 'https://app.test/authentication/invite/sekret' },
      breadcrumbs: [{ data: { url: '/authentication/reset/sekret', to: '/authentication/invite/sekret' } }],
    } as unknown as ErrorEvent);

    expect(JSON.stringify(event)).not.toContain('sekret');
  });
});
