// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  rootPost: vi.fn(),
  rootDelete: vi.fn(),
  tenantGet: vi.fn(),
  tenantPatch: vi.fn(),
  initNamespaceBilling: vi.fn(),
  getSession: vi.fn(),
  revalidateTag: vi.fn(),
  getDepartureCheck: vi.fn(),
  loggerWarn: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
}));
vi.mock('@/lib/cache/revalidate', () => ({ revalidateTag: mocks.revalidateTag }));
vi.mock('@/lib/api/fetcher', () => ({
  rootApi: { post: mocks.rootPost, delete: mocks.rootDelete },
  tenantApi: { get: mocks.tenantGet, patch: mocks.tenantPatch },
}));
vi.mock('@/edition/server', () => ({ initNamespaceBilling: mocks.initNamespaceBilling }));
vi.mock('@/lib/auth/session', () => ({ getSession: mocks.getSession }));
vi.mock('@/server/services/api.service', () => ({ getDepartureCheck: mocks.getDepartureCheck }));
vi.mock('@/lib/logger/server', () => ({
  createServerLogger: () => ({ warn: mocks.loggerWarn, error: vi.fn(), info: vi.fn(), debug: vi.fn() }),
}));

import { APIError } from '@/lib/api/errors';
import {
  createNamespaceAction,
  deleteNamespaceAction,
  getDepartureCheckAction,
  getNamespaceSettings,
  leaveNamespaceAction,
  restoreNamespaceAction,
  updateNamespaceSettingsAction,
} from './namespace.actions';

const STATE = { success: false, error: null };
const tags = () => mocks.revalidateTag.mock.calls.map(([t]) => t);

function form(values: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) fd.set(k, v);
  return fd;
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getSession.mockResolvedValue({ isAuthenticated: true });
  mocks.initNamespaceBilling.mockResolvedValue(null);
});

describe('createNamespaceAction', () => {
  it('refuses unauthenticated callers', async () => {
    mocks.getSession.mockResolvedValue({ isAuthenticated: false });

    expect(await createNamespaceAction(STATE, form({ name: 'acme' }))).toEqual({ success: false, error: 'Not authenticated' });
    expect(mocks.rootPost).not.toHaveBeenCalled();
  });

  it('returns field errors for an invalid name without calling the API', async () => {
    const result = await createNamespaceAction(STATE, form({ name: 'Bad Name!' }));

    expect(result.success).toBe(false);
    expect(result.fieldErrors).toHaveProperty('name');
    expect(mocks.rootPost).not.toHaveBeenCalled();
  });

  it('creates the namespace, revalidates and lands on it when billing is off', async () => {
    mocks.rootPost.mockResolvedValue({ res: { name: 'acme' } });

    const result = await createNamespaceAction(STATE, form({ name: 'acme' }));

    expect(mocks.rootPost).toHaveBeenCalledWith('/api/v1/namespaces', { name: 'acme' });
    expect(tags()).toEqual(['namespaces']);
    expect(result).toMatchObject({ success: true, data: { name: 'acme', redirectTo: '/core/acme' } });
  });

  it('returns the API error when creation is rejected and does not revalidate', async () => {
    mocks.rootPost.mockResolvedValue({ error: 'name taken' });

    expect(await createNamespaceAction(STATE, form({ name: 'acme' }))).toMatchObject({ success: false, error: 'name taken' });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });

  it('lands on the destination the edition billing slot picks', async () => {
    mocks.rootPost.mockResolvedValue({ res: { name: 'acme' } });
    mocks.initNamespaceBilling.mockResolvedValue('/core/acme/billing/add-payment');

    const result = await createNamespaceAction(STATE, form({ name: 'acme' }));

    expect(mocks.initNamespaceBilling).toHaveBeenCalledWith('acme');
    expect(result.data?.redirectTo).toBe('/core/acme/billing/add-payment');
  });

  it('returns the thrown error message instead of throwing', async () => {
    mocks.rootPost.mockRejectedValue(new Error('conflict'));

    expect(await createNamespaceAction(STATE, form({ name: 'acme' }))).toEqual({ success: false, error: 'conflict' });
  });
});

describe('deleteNamespaceAction', () => {
  it('refuses unauthenticated callers', async () => {
    mocks.getSession.mockResolvedValue({ isAuthenticated: false });

    expect(await deleteNamespaceAction('acme')).toEqual({ success: false, error: 'Not authenticated' });
    expect(mocks.rootDelete).not.toHaveBeenCalled();
  });

  it('deletes through the root API and revalidates namespaces', async () => {
    mocks.rootDelete.mockResolvedValue({});

    expect(await deleteNamespaceAction('acme')).toEqual({ success: true });
    expect(mocks.rootDelete).toHaveBeenCalledWith('/api/v1/namespaces/acme');
    expect(tags()).toEqual(['namespaces']);
  });

  it('returns the API error without revalidating', async () => {
    mocks.rootDelete.mockRejectedValue(new Error('forbidden'));

    expect(await deleteNamespaceAction('acme')).toEqual({ success: false, error: 'forbidden' });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });
});

describe('restoreNamespaceAction', () => {
  const restoreForm = () => form({ name: 'acme', token: 'tok' });

  it.each<Record<string, string>>([{ name: '', token: 'tok' }, { name: 'acme', token: '' }, {}])('rejects an incomplete link %j', async (values) => {
    const result = await restoreNamespaceAction(STATE, form(values));

    expect(result).toMatchObject({ success: false, error: expect.stringMatching(/incomplete/i) });
    expect(mocks.getSession).not.toHaveBeenCalled();
  });

  it('refuses unauthenticated callers', async () => {
    mocks.getSession.mockResolvedValue({ isAuthenticated: false });

    expect(await restoreNamespaceAction(STATE, restoreForm())).toEqual({ success: false, error: 'Not authenticated' });
    expect(mocks.rootPost).not.toHaveBeenCalled();
  });

  it('posts the token, revalidates and redirects to the dashboard for a resumed trial', async () => {
    mocks.rootPost.mockResolvedValue({ res: { name: 'acme' } });

    await expect(restoreNamespaceAction(STATE, restoreForm())).rejects.toThrow('NEXT_REDIRECT /core');
    expect(mocks.rootPost).toHaveBeenCalledWith('/api/v1/namespaces/acme/restore', { token: 'tok' });
    expect(tags()).toEqual(['namespaces']);
  });

  it('redirects to the billing dashboard when billing action is required', async () => {
    mocks.rootPost.mockResolvedValue({ res: { billing_action_required: true } });

    await expect(restoreNamespaceAction(STATE, restoreForm())).rejects.toThrow('NEXT_REDIRECT /core/acme/billing');
  });

  it('returns the API error without redirecting or revalidating', async () => {
    mocks.rootPost.mockResolvedValue({ error: 'no' });

    expect(await restoreNamespaceAction(STATE, restoreForm())).toEqual({ success: false, error: 'no' });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });

  it.each([
    [403, /different account/i],
    [410, /expired/i],
    [404, /no longer valid/i],
  ])('maps API status %i to an actionable message', async (code, pattern) => {
    mocks.rootPost.mockRejectedValue(new APIError(code, 'raw', 'ERR'));

    const result = await restoreNamespaceAction(STATE, restoreForm());

    expect(result.success).toBe(false);
    expect(result.error).toMatch(pattern);
  });

  it('passes through other error messages', async () => {
    mocks.rootPost.mockRejectedValue(new APIError(500, 'upstream exploded', 'ERR'));

    expect(await restoreNamespaceAction(STATE, restoreForm())).toEqual({ success: false, error: 'upstream exploded' });
  });
});

describe('getDepartureCheckAction', () => {
  it('returns null for unauthenticated callers without querying', async () => {
    mocks.getSession.mockResolvedValue({ isAuthenticated: false });

    expect(await getDepartureCheckAction('acme')).toBeNull();
    expect(mocks.getDepartureCheck).not.toHaveBeenCalled();
  });

  it('delegates to the service for authenticated callers', async () => {
    const check = { can_leave: true };
    mocks.getDepartureCheck.mockResolvedValue(check);

    expect(await getDepartureCheckAction('acme')).toBe(check);
    expect(mocks.getDepartureCheck).toHaveBeenCalledWith('acme');
  });
});

describe('leaveNamespaceAction', () => {
  it('refuses unauthenticated callers', async () => {
    mocks.getSession.mockResolvedValue({ isAuthenticated: false });

    expect(await leaveNamespaceAction('acme')).toEqual({ success: false, error: 'Not authenticated' });
    expect(mocks.rootPost).not.toHaveBeenCalled();
  });

  it('posts to the leave endpoint and revalidates namespaces', async () => {
    mocks.rootPost.mockResolvedValue({});

    expect(await leaveNamespaceAction('acme')).toEqual({ success: true });
    expect(mocks.rootPost).toHaveBeenCalledWith('/api/v1/namespaces/acme/leave', {});
    expect(tags()).toEqual(['namespaces']);
  });

  it('returns the API error (e.g. last admin lockout) without revalidating', async () => {
    mocks.rootPost.mockRejectedValue(new Error('last admin'));

    expect(await leaveNamespaceAction('acme')).toEqual({ success: false, error: 'last admin' });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });
});

describe('getNamespaceSettings', () => {
  it('returns null for unauthenticated callers', async () => {
    mocks.getSession.mockResolvedValue({ isAuthenticated: false });

    expect(await getNamespaceSettings('acme')).toBeNull();
    expect(mocks.tenantGet).not.toHaveBeenCalled();
  });

  it('returns the settings from the security endpoint', async () => {
    mocks.tenantGet.mockResolvedValue({ res: { require_2fa: true } });

    expect(await getNamespaceSettings('acme')).toEqual({ require_2fa: true });
    expect(mocks.tenantGet).toHaveBeenCalledWith('/api/v1/security?namespace=acme');
  });

  it('returns null when the read fails', async () => {
    mocks.tenantGet.mockRejectedValue(new Error('403'));

    expect(await getNamespaceSettings('acme')).toBeNull();
  });
});

describe('updateNamespaceSettingsAction', () => {
  it('refuses unauthenticated callers', async () => {
    mocks.getSession.mockResolvedValue({ isAuthenticated: false });

    expect(await updateNamespaceSettingsAction('acme', STATE, form({ require_2fa: 'true' }))).toEqual({
      success: false,
      error: 'Not authenticated',
    });
    expect(mocks.tenantPatch).not.toHaveBeenCalled();
  });

  it.each([
    ['true', true],
    ['false', false],
    ['', false],
  ])('patches require_2fa=%s as %s', async (raw, expected) => {
    mocks.tenantPatch.mockResolvedValue({});

    const result = await updateNamespaceSettingsAction('acme', STATE, raw ? form({ require_2fa: raw }) : form({}));

    expect(result).toEqual({ success: true, error: null });
    expect(mocks.tenantPatch).toHaveBeenCalledWith('/api/v1/security?namespace=acme', { require_2fa: expected });
    // No cache tag: getNamespaceSettings is per-request (React cache), nothing to revalidate.
    expect(tags()).toEqual([]);
  });

  it('returns the API error without revalidating', async () => {
    mocks.tenantPatch.mockRejectedValue(new Error('denied'));

    expect(await updateNamespaceSettingsAction('acme', STATE, form({ require_2fa: 'true' }))).toEqual({
      success: false,
      error: 'denied',
    });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });
});
