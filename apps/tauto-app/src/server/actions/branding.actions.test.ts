// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  rootPatch: vi.fn(),
  rootDelete: vi.fn(),
  getSession: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock('@/lib/cache/revalidate', () => ({ revalidateTag: mocks.revalidateTag }));
vi.mock('@/lib/api/fetcher', () => ({ rootApi: { patch: mocks.rootPatch, delete: mocks.rootDelete, get: vi.fn() } }));
vi.mock('@/lib/auth/session', () => ({ getSession: mocks.getSession, getAuthToken: async () => 'tok' }));
vi.mock('@/config/app.config', () => ({ config: { api: { rootURL: 'http://root' } } }));

import {
  removeWorkspaceLogoAction,
  updateWorkspaceNameAction,
  uploadWorkspaceLogoAction,
} from './branding.actions';

const prev = { success: false, error: null };
const png = (size = 10, type = 'image/png') => {
  const fd = new FormData();
  fd.set('file', new File([new Uint8Array(size)], 'l.png', { type }));
  return fd;
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getSession.mockResolvedValue({ isAuthenticated: true });
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })));
});

describe('updateWorkspaceNameAction', () => {
  it('trims, patches JSON and revalidates the branding tag', async () => {
    const fd = new FormData();
    fd.set('display_name', '  Acme ');
    expect(await updateWorkspaceNameAction('ns', prev, fd)).toEqual({ success: true, error: null });
    expect(mocks.rootPatch).toHaveBeenCalledWith(
      '/api/v1/namespaces/ns/settings',
      { display_name: 'Acme' },
      { json: true },
    );
    expect(mocks.revalidateTag).toHaveBeenCalledWith('branding:ns');
    expect(mocks.revalidateTag).toHaveBeenCalledWith('api-config');
  });

  it('rejects an over-long name without calling the API', async () => {
    const fd = new FormData();
    fd.set('display_name', 'x'.repeat(65));
    expect((await updateWorkspaceNameAction('ns', prev, fd)).success).toBe(false);
    expect(mocks.rootPatch).not.toHaveBeenCalled();
  });

  it('requires a session', async () => {
    mocks.getSession.mockResolvedValue({ isAuthenticated: false });
    expect((await updateWorkspaceNameAction('ns', prev, new FormData())).success).toBe(false);
  });
});

describe('uploadWorkspaceLogoAction', () => {
  it('sends multipart with the bearer token', async () => {
    expect((await uploadWorkspaceLogoAction('ns', prev, png())).success).toBe(true);
    const [url, init] = vi.mocked(fetch).mock.calls[0]!;
    expect(url).toBe('http://root/api/v1/namespaces/ns/logo');
    expect(init).toMatchObject({ method: 'PUT', headers: { Authorization: 'Bearer tok' } });
    expect(init?.body).toBeInstanceOf(FormData);
    expect(mocks.revalidateTag).toHaveBeenCalledWith('branding:ns');
    expect(mocks.revalidateTag).toHaveBeenCalledWith('api-config');
  });

  it('hints on wrong type and size before calling the API', async () => {
    expect((await uploadWorkspaceLogoAction('ns', prev, png(10, 'image/svg+xml'))).error).toMatch(/PNG or JPEG/);
    expect((await uploadWorkspaceLogoAction('ns', prev, png(600 * 1024))).error).toMatch(/512 KB/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('surfaces the API error', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ error: 'Truncated PNG' }), { status: 422 }));
    expect(await uploadWorkspaceLogoAction('ns', prev, png())).toEqual({ success: false, error: 'Truncated PNG' });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });
});

describe('removeWorkspaceLogoAction', () => {
  it('deletes and revalidates', async () => {
    expect((await removeWorkspaceLogoAction('ns')).success).toBe(true);
    expect(mocks.rootDelete).toHaveBeenCalledWith('/api/v1/namespaces/ns/logo');
    expect(mocks.revalidateTag).toHaveBeenCalledWith('branding:ns');
    expect(mocks.revalidateTag).toHaveBeenCalledWith('api-config');
  });
});
