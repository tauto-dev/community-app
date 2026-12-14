// @vitest-environment node
/**
 * The app-wide session-expiry watcher re-runs on every client navigation. It
 * used to call `getSessionStatus()`, which fans out one *uncached* tenant SSO
 * request per namespace — turning each in-app navigation into N backend calls
 * while the watcher read only cookie-derived fields.
 *
 * `getAppSession()` is the split-out cookie-only path. These tests pin that it
 * stays free of network work, and that the full status action keeps its fan-out
 * for the account page that actually renders it.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const getSession = vi.fn();
const getNamespaces = vi.fn();
const getSSOStatus = vi.fn();

vi.mock('@/lib/auth/session', () => ({ getSession: () => getSession() }));
vi.mock('@/server/services/api.service', () => ({ getNamespaces: () => getNamespaces() }));
vi.mock('@/edition', () => ({
  getSSOStatus: (ns: string) => getSSOStatus(ns),
}));

import { getAppSession, getSessionStatus } from './session-status.actions';

const SESSION = {
  expiration: 1_800_000_000_000,
  username: 'ada',
  isAuthenticated: true,
};

beforeEach(() => {
  vi.clearAllMocks();
  getSession.mockResolvedValue(SESSION);
  getNamespaces.mockResolvedValue(['alpha', 'beta', 'gamma']);
  getSSOStatus.mockResolvedValue({
    sso_enforced: true,
    sso_verified: true,
    expires_at: '2026-01-01T00:00:00Z',
  });
});

describe('getAppSession', () => {
  it('reads cookies only — no namespace or SSO requests', async () => {
    const app = await getAppSession();

    expect(app).toEqual({
      expiresAt: SESSION.expiration,
      username: SESSION.username,
      isAuthenticated: SESSION.isAuthenticated,
    });
    expect(getNamespaces).not.toHaveBeenCalled();
    expect(getSSOStatus).not.toHaveBeenCalled();
  });
});

describe('getSessionStatus', () => {
  it('still fans out one SSO check per namespace for the account page', async () => {
    const status = await getSessionStatus();

    expect(getSSOStatus).toHaveBeenCalledTimes(3);
    expect(status.app.username).toBe('ada');
    expect(status.ssoSessions.map((s) => s.namespace)).toEqual(['alpha', 'beta', 'gamma']);
  });

  it('reports only namespaces that actually enforce SSO', async () => {
    getSSOStatus.mockImplementation(async (ns: string) => ({
      sso_enforced: ns === 'beta',
      sso_verified: false,
      expires_at: null,
    }));

    const status = await getSessionStatus();

    expect(status.ssoSessions).toHaveLength(1);
    expect(status.ssoSessions[0]?.namespace).toBe('beta');
  });
});
