// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/headers', () => ({
  headers: vi.fn(async () => new Headers({ 'x-forwarded-for': '6.6.6.6, 203.0.113.9', traceparent: '00-abc-def-01' })),
}));

import { apiHeaders } from './fetcher-http';

describe('apiHeaders', () => {
  it('marks the call as the front and forwards the last-hop client address', async () => {
    const headers = await apiHeaders({ 'Content-Type': 'application/json' });

    // The last hop is what our ingress appended; the first is client-controlled.
    expect(headers).toMatchObject({
      'Content-Type': 'application/json',
      'X-TAUTO-FRONT': '1',
      'X-Forwarded-For': '203.0.113.9',
      traceparent: '00-abc-def-01',
    });
  });
});
