// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => ({ value: 'x' }) }) }));
vi.mock('@/lib/auth/token-crypto', () => ({ decryptToken: async () => 'tok' }));
vi.mock('@/config/app.config', () => ({ config: { api: { rootURL: 'http://root' }, auth: { cookieNames: { token: 't' } } } }));
const relay = vi.hoisted(() => vi.fn(async () => new Response(null, { status: 200 })));
vi.mock('@/lib/branding-proxy', () => ({ relayLogo: relay }));

import { NextRequest } from 'next/server';
import { GET } from './route';

const call = (q: string) => GET(new NextRequest(`http://app/api/v1/workspace-logo${q}`));

describe('workspace-logo proxy', () => {
  it.each(['', '?namespace=..', '?namespace=a/b', '?namespace=A'])('rejects %s', async (q) => {
    expect((await call(q)).status).toBe(400);
    expect(relay).not.toHaveBeenCalled();
  });

  it('forwards a valid slug with the bearer token', async () => {
    await call('?namespace=team-1');
    expect(relay).toHaveBeenCalledWith('http://root/api/v1/namespaces/team-1/logo', { Authorization: 'Bearer tok' }, null);
  });
});
