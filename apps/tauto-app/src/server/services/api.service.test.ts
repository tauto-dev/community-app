// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  tenantGet: vi.fn(),
  rootGet: vi.fn(),
  getAuthToken: vi.fn(),
  getApiConfig: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

vi.mock('next/navigation', () => ({ notFound: mocks.notFound }));
vi.mock('@/lib/api/fetcher', () => ({
  tenantApi: { get: mocks.tenantGet },
  rootApi: { get: mocks.rootGet },
}));
vi.mock('@/lib/auth/session', () => ({ getAuthToken: mocks.getAuthToken }));
vi.mock('@/lib/api/root-config', () => ({ getApiConfig: mocks.getApiConfig }));

import { ForbiddenError, NotFoundError } from '@/lib/api/errors';
import {
  getAccentPreference,
  getAuditEvents,
  getDepartureCheck,
  getEntities,
  getHostFacts,
  getInvitations,
  getNamespaces,
  getNotificationTargets,
  getPendingInvitations,
  getSchedules,
  getProject,
  getProjects,
  getResourceViewPreference,
  getRunner,
  getRunnerNames,
  getRunners,
  getSSOConnections,
  getStatisticsRuns,
  getTenantStatistics,
  getUserPreferences,
  getVaultCredentialNames,
} from './api.service';

const NS = 'acme';

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getAuthToken.mockResolvedValue('jwt');
  mocks.getApiConfig.mockResolvedValue({ edition: 'cloud' });
  mocks.notFound.mockImplementation(() => {
    throw new Error('NEXT_NOT_FOUND');
  });
});

describe('list fetchers', () => {
  it('fetch the entity endpoint with forbidden errors enabled and return items + meta', async () => {
    mocks.tenantGet.mockResolvedValue({ res: [{ name: 'p1' }], meta: { page: 1 } });

    expect(await getProjects(NS)).toEqual({ items: [{ name: 'p1' }], meta: { page: 1 } });
    expect(mocks.tenantGet).toHaveBeenCalledWith('/api/v1/projects?namespace=acme', { throwOnForbidden: true });
  });

  it('append query params, skipping null and undefined values', async () => {
    mocks.tenantGet.mockResolvedValue({ res: [] });

    await getProjects(NS, { page: 2, search: undefined, q: null, name: 'a b' } as never);

    expect(mocks.tenantGet.mock.calls[0]![0]).toBe('/api/v1/projects?namespace=acme&page=2&name=a+b');
  });

  it('default a missing result to an empty list', async () => {
    mocks.tenantGet.mockResolvedValue({ res: undefined });

    expect(await getEntities('hosts', NS)).toEqual({ items: [], meta: undefined });
  });

  it('propagate ForbiddenError to the caller', async () => {
    mocks.tenantGet.mockRejectedValue(new ForbiddenError());

    await expect(getProjects(NS)).rejects.toBeInstanceOf(ForbiddenError);
  });
});

describe('single-entity fetchers', () => {
  it('return the entity', async () => {
    mocks.tenantGet.mockResolvedValue({ res: { name: 'p1' } });

    expect(await getProject(NS, 'p1')).toEqual({ name: 'p1' });
    expect(mocks.tenantGet.mock.calls[0]![0]).toContain('p1');
  });

  it('trigger the not-found page on 404', async () => {
    mocks.tenantGet.mockRejectedValue(new NotFoundError());

    await expect(getProject(NS, 'p1')).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('rethrow other errors', async () => {
    mocks.tenantGet.mockRejectedValue(new ForbiddenError());

    await expect(getProject(NS, 'p1')).rejects.toBeInstanceOf(ForbiddenError);
    expect(mocks.notFound).not.toHaveBeenCalled();
  });
});

describe('getNamespaces', () => {
  it('returns [] without a session and does not call the API', async () => {
    mocks.getAuthToken.mockResolvedValue(undefined);

    expect(await getNamespaces()).toEqual([]);
    expect(mocks.rootGet).not.toHaveBeenCalled();
  });

  it('fetches with the token and returns the names', async () => {
    mocks.rootGet.mockResolvedValue({ res: ['a', 'b'] });

    expect(await getNamespaces()).toEqual(['a', 'b']);
    expect(mocks.rootGet).toHaveBeenCalledWith('/api/v1/namespaces', { token: 'jwt' });
  });

  it('treats a non-array body and a 404 as no namespaces, but rethrows other errors', async () => {
    mocks.rootGet.mockResolvedValueOnce({ res: { not: 'array' } });
    expect(await getNamespaces()).toEqual([]);

    mocks.rootGet.mockRejectedValueOnce(new NotFoundError());
    expect(await getNamespaces()).toEqual([]);

    mocks.rootGet.mockRejectedValueOnce(new Error('500'));
    await expect(getNamespaces()).rejects.toThrow('500');
  });
});

describe('getInvitations', () => {
  it('returns [] without a session', async () => {
    mocks.getAuthToken.mockResolvedValue(undefined);

    expect(await getInvitations()).toEqual([]);
    expect(mocks.rootGet).not.toHaveBeenCalled();
  });

  it('reads the pending endpoint, tolerating 404 and non-array bodies', async () => {
    mocks.rootGet.mockResolvedValueOnce({ res: [{ id: 1 }] });
    expect(await getInvitations()).toEqual([{ id: 1 }]);
    expect(mocks.rootGet).toHaveBeenCalledWith('/api/v1/invitations/pending', { token: 'jwt' });

    mocks.rootGet.mockResolvedValueOnce({ res: null });
    expect(await getInvitations()).toEqual([]);

    mocks.rootGet.mockRejectedValueOnce(new NotFoundError());
    expect(await getInvitations()).toEqual([]);
  });
});

describe('user preferences', () => {
  it('return defaults without a session', async () => {
    mocks.getAuthToken.mockResolvedValue(undefined);

    expect(await getUserPreferences()).toEqual({});
    expect(await getAccentPreference()).toBeNull();
    expect(await getResourceViewPreference()).toBe('form');
    expect(mocks.rootGet).not.toHaveBeenCalled();
  });

  it('return the saved table columns', async () => {
    mocks.rootGet.mockResolvedValue({ res: { ui_preferences: { tableColumns: { hosts: ['name'] } } } });

    expect(await getUserPreferences()).toEqual({ hosts: ['name'] });
  });

  it('fall back to defaults when the fetch fails', async () => {
    mocks.rootGet.mockRejectedValue(new Error('down'));

    expect(await getUserPreferences()).toEqual({});
    expect(await getAccentPreference()).toBeNull();
    expect(await getResourceViewPreference()).toBe('form');
  });

  it('ignore unknown accent and view values', async () => {
    mocks.rootGet.mockResolvedValue({ res: { ui_preferences: { accentTheme: 'not-an-accent', resourceView: 'bogus' } } });

    expect(await getAccentPreference()).toBeNull();
    expect(await getResourceViewPreference()).toBe('form');
  });
});

describe('fallback-on-error fetchers', () => {
  it('getHostFacts returns null on 404 and rethrows the rest', async () => {
    mocks.tenantGet.mockRejectedValueOnce(new NotFoundError());
    expect(await getHostFacts(NS, 'h')).toBeNull();

    mocks.tenantGet.mockRejectedValueOnce(new ForbiddenError());
    await expect(getHostFacts(NS, 'h')).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('getNotificationTargets returns null when forbidden, [] when empty', async () => {
    mocks.tenantGet.mockRejectedValueOnce(new ForbiddenError());
    expect(await getNotificationTargets(NS)).toBeNull();

    mocks.tenantGet.mockResolvedValueOnce({ res: undefined });
    expect(await getNotificationTargets(NS)).toEqual([]);

    mocks.tenantGet.mockRejectedValueOnce(new Error('500'));
    await expect(getNotificationTargets(NS)).rejects.toThrow('500');
  });

  it('getAuditEvents returns null when forbidden and forwards the query', async () => {
    mocks.tenantGet.mockResolvedValueOnce({ res: [{ id: 1 }], meta: { page: 2 } });
    expect(await getAuditEvents(NS, { page: 2 })).toEqual({ items: [{ id: 1 }], meta: { page: 2 } });
    expect(mocks.tenantGet.mock.calls[0]![0]).toBe('/api/v1/audit?namespace=acme&page=2');

    mocks.tenantGet.mockRejectedValueOnce(new ForbiddenError());
    expect(await getAuditEvents(NS, {})).toBeNull();
  });

  it('getSchedules returns [] on 404', async () => {
    mocks.tenantGet.mockRejectedValueOnce(new NotFoundError());

    expect(await getSchedules(NS, { play: 'p' })).toEqual([]);
  });

  it('getRunner returns undefined on 404', async () => {
    mocks.tenantGet.mockRejectedValueOnce(new NotFoundError());

    expect(await getRunner(NS, 'r')).toBeUndefined();
  });

  it('getRunnerNames maps runner names and returns [] when forbidden', async () => {
    mocks.tenantGet.mockResolvedValueOnce({ res: { runners: [{ name: 'a' }, { name: 'b' }] } });
    expect(await getRunnerNames(NS)).toEqual(['a', 'b']);

    mocks.tenantGet.mockRejectedValueOnce(new ForbiddenError());
    expect(await getRunnerNames(NS)).toEqual([]);

    mocks.tenantGet.mockResolvedValueOnce({ res: undefined });
    expect(await getRunnerNames(NS)).toEqual([]);
  });

  it('getVaultCredentialNames requests vault credentials and returns [] when forbidden', async () => {
    mocks.tenantGet.mockResolvedValueOnce({ res: [{ name: 'v1' }, { name: 'v2' }] });
    expect(await getVaultCredentialNames(NS)).toEqual(['v1', 'v2']);
    expect(mocks.tenantGet.mock.calls[0]![0]).toBe('/api/v1/credentials?namespace=acme&type=vault&page_size=100');

    mocks.tenantGet.mockRejectedValueOnce(new ForbiddenError());
    expect(await getVaultCredentialNames(NS)).toEqual([]);
  });
});

describe('getPendingInvitations', () => {
  it('reads the namespace invitations from the root API with query params', async () => {
    mocks.rootGet.mockResolvedValue({ res: [{ id: 1 }], meta: { page: 1 } });

    expect(await getPendingInvitations(NS, { page: 1 })).toEqual({ items: [{ id: 1 }], meta: { page: 1 } });
    expect(mocks.rootGet).toHaveBeenCalledWith('/api/v1/invitations/acme?page=1', { throwOnForbidden: true });
  });
});

describe('statistics filters', () => {
  it('getTenantStatistics sends only the filters that are set', async () => {
    mocks.tenantGet.mockResolvedValue({ res: { total: 1 } });

    expect(await getTenantStatistics(NS, { from_date: '2025-01-01' })).toEqual({ total: 1 });
    const url = mocks.tenantGet.mock.calls[0]![0] as string;
    expect(url).toContain('from_date=2025-01-01');
    expect(url).not.toContain('to_date');
  });

  it('getStatisticsRuns keeps page 0 and returns items + meta', async () => {
    mocks.tenantGet.mockResolvedValue({ res: [{ name: 'r' }], meta: { page: 0 } });

    const result = await getStatisticsRuns(NS, 'failed', { page: 0, page_size: 10 });

    expect(result).toEqual({ items: [{ name: 'r' }], meta: { page: 0 } });
    const url = mocks.tenantGet.mock.calls[0]![0] as string;
    expect(url).toContain('page=0');
    expect(url).toContain('page_size=10');
  });
});

describe('getDepartureCheck', () => {
  it('returns the check from the root API', async () => {
    mocks.rootGet.mockResolvedValue({ res: { can_leave: false } });

    expect(await getDepartureCheck(NS)).toEqual({ can_leave: false });
    expect(mocks.rootGet).toHaveBeenCalledWith('/api/v1/namespaces/acme/departure-check');
  });

  it('is null on any failure, so the API stays the real enforcement', async () => {
    mocks.rootGet.mockRejectedValue(new Error('down'));

    expect(await getDepartureCheck(NS)).toBeNull();
  });

  it('is null for an empty body', async () => {
    mocks.rootGet.mockResolvedValue({ res: undefined });

    expect(await getDepartureCheck(NS)).toBeNull();
  });
});

describe('SaaS-only fetchers in community', () => {
  it('answer empty without calling the routes the community API does not have', async () => {
    mocks.getApiConfig.mockResolvedValue({ edition: 'community' });
    mocks.tenantGet.mockRejectedValue(new NotFoundError('Resource not found'));
    mocks.rootGet.mockRejectedValue(new NotFoundError('Resource not found'));

    expect(await getSSOConnections(NS)).toEqual([]);
    expect(await getRunners(NS)).toBeUndefined();
    expect(await getRunnerNames(NS)).toEqual([]);
    expect(await getDepartureCheck(NS)).toBeNull();
    expect(mocks.tenantGet).not.toHaveBeenCalled();
    expect(mocks.rootGet).not.toHaveBeenCalled();
  });

  it('still surface a 404 in cloud', async () => {
    mocks.tenantGet.mockRejectedValue(new NotFoundError('Resource not found'));

    await expect(getSSOConnections(NS)).rejects.toBeInstanceOf(NotFoundError);
  });
});
