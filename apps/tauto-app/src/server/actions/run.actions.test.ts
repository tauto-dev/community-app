// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  tenantPost: vi.fn(),
  tenantDelete: vi.fn(),
  rootPost: vi.fn(),
  rootDelete: vi.fn(),
  getSession: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock('@/lib/api/fetcher', () => ({
  tenantApi: { post: mocks.tenantPost, delete: mocks.tenantDelete },
  rootApi: { post: mocks.rootPost, delete: mocks.rootDelete },
}));
vi.mock('@/lib/auth/session', () => ({ getSession: mocks.getSession }));
vi.mock('@/lib/cache/revalidate', () => ({ revalidateTag: mocks.revalidateTag }));

import { cancelRun, deleteEntityAction, joinNamespace, rerunRun, runEntity, stopRun } from './run.actions';

const NS = 'team-one';
const ENC = 'team-one';
const tags = () => mocks.revalidateTag.mock.calls.map(([t]) => t);

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getSession.mockResolvedValue({ isAuthenticated: true });
});

describe('unauthenticated callers', () => {
  const calls: Array<[string, () => Promise<unknown>]> = [
    ['runEntity', () => runEntity('plays', 'p', NS)],
    ['rerunRun', () => rerunRun('r', NS)],
    ['cancelRun', () => cancelRun('plays', 'p', 'r', NS)],
    ['stopRun', () => stopRun('r', NS)],
    ['deleteEntityAction', () => deleteEntityAction('hosts', 'h', NS)],
    ['joinNamespace', () => joinNamespace('tok')],
  ];

  it.each(calls)('%s is refused without touching the API', async (_name, call) => {
    mocks.getSession.mockResolvedValue({ isAuthenticated: false });

    expect(await call()).toEqual({ success: false, error: 'Not authenticated' });
    expect(mocks.tenantPost).not.toHaveBeenCalled();
    expect(mocks.tenantDelete).not.toHaveBeenCalled();
    expect(mocks.rootPost).not.toHaveBeenCalled();
    expect(mocks.rootDelete).not.toHaveBeenCalled();
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });
});

describe('runEntity', () => {
  it('posts to the play run endpoint without a body and returns the run', async () => {
    mocks.tenantPost.mockResolvedValue({ res: { run_name: 'r1', status: 'pending' }, message: 'started' });

    const result = await runEntity('plays', 'deploy', NS);

    expect(mocks.tenantPost).toHaveBeenCalledWith(`/api/v1/plays/deploy/run?namespace=${ENC}`, undefined, undefined);
    expect(result).toEqual({ success: true, data: { run_name: 'r1', status: 'pending' }, message: 'started' });
    expect(tags()).toEqual(['runs']);
  });

  it('sends overrides as a JSON body', async () => {
    mocks.tenantPost.mockResolvedValue({ res: {} });
    const overrides = { extra_vars: { a: 1 } } as never;

    await runEntity('plays', 'deploy', NS, overrides);

    expect(mocks.tenantPost).toHaveBeenCalledWith(expect.any(String), overrides, { json: true });
  });

  it('returns the error message instead of throwing and does not revalidate', async () => {
    mocks.tenantPost.mockRejectedValue(new Error('quota exceeded'));

    expect(await runEntity('plays', 'deploy', NS)).toEqual({ success: false, error: 'quota exceeded' });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });

  it('falls back to a generic message for non-Error rejections', async () => {
    mocks.tenantPost.mockRejectedValue('boom');

    const result = await runEntity('plays', 'deploy', NS);

    expect(result.success).toBe(false);
    expect(result.error).toMatch(/could not start the run/i);
  });
});

describe.each([
  ['rerunRun', () => rerunRun('r1', NS), `/api/v1/runs/r1/rerun?namespace=${ENC}`],
  ['stopRun', () => stopRun('r1', NS), `/api/v1/runs/r1/stop?namespace=${ENC}`],
  ['cancelRun', () => cancelRun('plays', 'deploy', 'r1', NS), `/api/v1/plays/deploy/cancel/r1?namespace=${ENC}`],
])('%s', (_name, call, endpoint) => {
  it('posts to its endpoint, revalidates runs and returns the payload', async () => {
    mocks.tenantPost.mockResolvedValue({ res: { run_name: 'r1', status: 'x' }, message: 'm' });

    expect(await call()).toEqual({ success: true, data: { run_name: 'r1', status: 'x' }, message: 'm' });
    expect(mocks.tenantPost).toHaveBeenCalledWith(endpoint);
    expect(tags()).toEqual(['runs']);
  });

  it('returns the API error without revalidating', async () => {
    mocks.tenantPost.mockRejectedValue(new Error('nope'));

    expect(await call()).toEqual({ success: false, error: 'nope' });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });
});

it('reruns only on the given hosts, as JSON', async () => {
  mocks.tenantPost.mockResolvedValue({ res: { run_name: 'r2', status: 'running' } });

  await rerunRun('r1', NS, { limit: '10.0.0.1,10.0.0.2' });

  expect(mocks.tenantPost).toHaveBeenCalledWith(
    `/api/v1/runs/r1/rerun?namespace=${ENC}`,
    { limit: '10.0.0.1,10.0.0.2' },
    { json: true }
  );
});

describe('deleteEntityAction', () => {
  it('deletes a tenant entity and revalidates its group', async () => {
    mocks.tenantDelete.mockResolvedValue({});

    expect(await deleteEntityAction('hosts', 'h1', NS)).toEqual({ success: true });
    expect(mocks.tenantDelete).toHaveBeenCalledWith(`/api/v1/hosts/h1?namespace=${ENC}`);
    expect(tags()).toEqual(['hosts']);
  });

  it('deletes invitations through the root API', async () => {
    mocks.rootDelete.mockResolvedValue({});

    expect(await deleteEntityAction('invitations', 'inv1', NS)).toEqual({ success: true });
    expect(mocks.rootDelete).toHaveBeenCalledWith('/api/v1/invitations/inv1');
    expect(mocks.tenantDelete).not.toHaveBeenCalled();
    expect(tags()).toEqual(['invitations']);
  });

  it('also busts the namespaces cache when a user is removed', async () => {
    mocks.tenantDelete.mockResolvedValue({});

    await deleteEntityAction('users', 'bob', NS);

    expect(tags()).toEqual(['users', 'namespaces']);
  });

  it('returns the API error and does not revalidate on failure', async () => {
    mocks.tenantDelete.mockRejectedValue(new Error('in use'));

    expect(await deleteEntityAction('hosts', 'h1', NS)).toEqual({ success: false, error: 'in use' });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });
});

it('builds run and delete endpoints for a namespace that needs URL-encoding', async () => {
  mocks.tenantPost.mockResolvedValue({ res: { run_name: 'r1', status: 'pending' } });
  mocks.tenantDelete.mockResolvedValue({});

  await runEntity('plays', 'deploy', 'a b');
  await deleteEntityAction('hosts', 'h1', 'a b');

  expect(mocks.tenantPost.mock.calls[0]![0]).toBe('/api/v1/plays/deploy/run?namespace=a%20b');
  expect(mocks.tenantDelete.mock.calls[0]![0]).toBe('/api/v1/hosts/h1?namespace=a%20b');
});

describe('joinNamespace', () => {
  it('accepts the invitation token and revalidates namespaces and invitations', async () => {
    mocks.rootPost.mockResolvedValue({});

    expect(await joinNamespace('tok')).toEqual({ success: true });
    expect(mocks.rootPost).toHaveBeenCalledWith('/api/v1/invitations/accept', { token: 'tok' });
    expect(tags()).toEqual(['namespaces', 'invitations']);
  });

  it('returns the API error on failure', async () => {
    mocks.rootPost.mockRejectedValue(new Error('expired'));

    expect(await joinNamespace('tok')).toEqual({ success: false, error: 'expired' });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });
});
