// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from './route';

vi.mock('@/config/app.config', () => ({ config: { app: { url: 'http://localhost:3000' } } }));

function request(to: string, { popup = true, nonce = 'Tk9OQ0U=' } = {}) {
  const headers: Record<string, string> = { 'x-nonce': nonce };
  if (popup) headers.cookie = 'auth_popup=1';
  return new NextRequest(`http://localhost:3000/authentication/popup/done?to=${encodeURIComponent(to)}`, { headers });
}

describe('popup done route', () => {
  it('hands the target to the opener with a nonce script and clears the marker', async () => {
    const res = await GET(request('/authentication/login?oauth_2fa=1'));
    const html = await res.text();

    expect(html).toContain('<script nonce="Tk9OQ0U=">');
    expect(html).toContain('"/authentication/login?oauth_2fa=1"');
    expect(res.headers.get('set-cookie')).toMatch(/auth_popup=;.*Expires=Thu, 01 Jan 1970/i);
  });

  it('falls back to /core for a target on another site', async () => {
    const html = await (await GET(request('//evil.com'))).text();

    expect(html).toContain('"/core"');
    expect(html).not.toContain('evil.com');
  });

  it('is a plain redirect outside a popup', async () => {
    const res = await GET(request('/core/acme', { popup: false }));

    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe('http://localhost:3000/core/acme');
  });
});
