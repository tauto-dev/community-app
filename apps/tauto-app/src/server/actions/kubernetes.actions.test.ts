// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';
import { getSession } from '@/lib/auth/session';
import { tenantApi } from '@/lib/api/fetcher';
import { redirect } from 'next/navigation';
import { saveKubernetesCluster } from './kubernetes.actions';

vi.mock('@/lib/auth/session', () => ({ getSession: vi.fn() }));
vi.mock('@/lib/cache/revalidate', () => ({ revalidateTag: vi.fn() }));
vi.mock('@/lib/api/fetcher', () => ({ tenantApi: { post: vi.fn() } }));
vi.mock('next/navigation', () => ({
  RedirectType: { replace: 'replace' },
  redirect: vi.fn(() => { throw new Error('NEXT_REDIRECT'); }),
}));
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getSession).mockResolvedValue({ isAuthenticated: true, token: undefined, expiration: undefined, username: undefined });
  vi.mocked(tenantApi.post).mockResolvedValue({ res: {}, error: '', message: '', code: 200 } as never);
});

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

it('updates the named runner and clears an emptied cap with an explicit null', async () => {
  await saveKubernetesCluster({ success: false, error: null }, form({
    name: 'eu west', host: 'https://h', verify_ssl: 'true', max_concurrent_runs: '', ca_cert: '',
  }), 'alpha', 'eu west');

  const [endpoint, body] = vi.mocked(tenantApi.post).mock.calls[0]!;
  expect(endpoint).toBe('/api/v1/cluster/eu%20west?namespace=alpha');
  expect(body).toEqual({ name: 'eu west', host: 'https://h', verify_ssl: true, max_concurrent_runs: null });
  expect(redirect).not.toHaveBeenCalled();
});

it('redirects off the old-name URL after a rename instead of letting it 404', async () => {
  await expect(saveKubernetesCluster({ success: false, error: null }, form({
    name: 'europe', host: 'https://h', verify_ssl: 'true', max_concurrent_runs: '',
  }), 'alpha', 'eu')).rejects.toThrow('NEXT_REDIRECT');

  expect(redirect).toHaveBeenCalledWith('/core/alpha/workspace', 'replace');
});

it('creates a runner with a numeric cap', async () => {
  await saveKubernetesCluster({ success: false, error: null }, form({
    name: 'eu', host: 'https://h', verify_ssl: 'false', max_concurrent_runs: '4',
  }), 'alpha');

  const [endpoint, body] = vi.mocked(tenantApi.post).mock.calls[0]!;
  expect(endpoint).toBe('/api/v1/cluster?namespace=alpha');
  expect(body).toMatchObject({ verify_ssl: false, max_concurrent_runs: 4 });
});
