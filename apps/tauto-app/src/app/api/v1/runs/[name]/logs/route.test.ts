// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from './route';

vi.mock('next/headers', () => ({
  cookies: async () => ({ get: () => ({ value: 'encrypted' }) }),
}));
vi.mock('@/lib/auth/token-crypto', () => ({ decryptToken: async () => 'test-token' }));
vi.mock('@/config/app.config', () => ({
  config: { api: { tenantURL: 'https://tenant.example' }, auth: { cookieNames: { token: 'jwt' } } },
}));
vi.mock('@/lib/logger/server', () => ({
  createServerLogger: () => ({ error: vi.fn() }),
}));

afterEach(() => vi.unstubAllGlobals());

describe('run log proxy', () => {
  it('streams downloads without buffering and forwards namespace and cancellation', async () => {
    let cancelled = false;
    let chunks = 0;
    const body = new ReadableStream({
      pull(controller) {
        if (chunks++ === 3) controller.close();
        else controller.enqueue(new TextEncoder().encode('chunk\n'));
      },
      cancel() { cancelled = true; },
    });
    const upstream = new Response(body, { headers: { 'Content-Type': 'text/plain' } });
    const json = vi.spyOn(upstream, 'json');
    const fetcher = vi.fn().mockResolvedValue(upstream);
    vi.stubGlobal('fetch', fetcher);
    const request = new NextRequest('https://front.example/api/v1/runs/run-1/logs?namespace=team%26one&download=1');
    const response = await GET(request, { params: Promise.resolve({ name: 'run-1' }) });
    const url = new URL(String(fetcher.mock.calls[0]![0]));
    expect(url.pathname).toBe('/api/v1/runs/run-1/logs/download');
    expect(url.searchParams.get('namespace')).toBe('team&one');
    expect(fetcher.mock.calls[0]![1].signal).toBeDefined();
    expect(json).not.toHaveBeenCalled();
    expect(response.headers.get('content-disposition')).toContain('attachment');
    // The upstream content type is passed through: never let it run as a page.
    expect(response.headers.get('content-security-policy')).toBe("default-src 'none'; sandbox");
    const reader = response.body!.getReader();
    expect((await reader.read()).value).toEqual(new TextEncoder().encode('chunk\n'));
    await reader.cancel();
    expect(cancelled).toBe(true);
  });
});
