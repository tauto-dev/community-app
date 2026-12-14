// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/config/app.config', () => ({ config: { api: { rootURL: 'http://api' } } }));
vi.mock('@/lib/api/fetcher-http', () => ({ apiHeaders: vi.fn(async (h = {}) => h) }));
const { warn } = vi.hoisted(() => ({ warn: vi.fn() }));
vi.mock('@/lib/logger/server', () => ({
  createServerLogger: () => ({ warn, error: warn, info: warn, debug: warn }),
}));

import { previewInvitationAction, resetPasswordAction } from './invitation-link.actions';

const fetchMock = vi.fn();
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

describe('invitation-link actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', fetchMock);
  });

  it('previews with the token in a JSON body, not the URL', async () => {
    fetchMock.mockResolvedValue(json(200, { invited_name: 'ann', expires_at: '2030-01-01T00:00:00Z' }));
    const res = await previewInvitationAction('sekret');
    expect(res).toEqual({ status: 'valid', invited_name: 'ann', expires_at: '2030-01-01T00:00:00Z' });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('http://api/api/v1/invitations/preview');
    expect(url).not.toContain('sekret');
    expect(JSON.parse(init.body)).toEqual({ token: 'sekret' });
    expect(init.headers['Content-Type']).toBe('application/json');
  });

  it('maps 404 to invalid and other failures to error', async () => {
    fetchMock.mockResolvedValueOnce(json(404, { error: 'invitation_invalid', message: 'invitation_invalid' }));
    expect(await previewInvitationAction('t')).toEqual({ status: 'invalid' });
    fetchMock.mockResolvedValueOnce(json(429, {}));
    expect((await previewInvitationAction('t')).status).toBe('error');
    fetchMock.mockRejectedValueOnce(new Error('down'));
    expect((await previewInvitationAction('t')).status).toBe('error');
  });

  it('resets the password with the token in the form body', async () => {
    fetchMock.mockResolvedValue(json(200, { message: 'Password updated' }));
    expect(await resetPasswordAction({ token: 'sekret', new_password: 'Str0ng!Passw0rd' })).toEqual({ success: true });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('http://api/api/v1/auth/password-reset');
    expect(url).not.toContain('sekret');
    expect(init.body.get('token')).toBe('sekret');
    expect(init.body.get('new_password')).toBe('Str0ng!Passw0rd');
  });

  it('flags a dead reset link and keeps a policy message', async () => {
    fetchMock.mockResolvedValueOnce(json(400, { error: 'reset_link_invalid', message: 'reset_link_invalid' }));
    expect(await resetPasswordAction({ token: 't', new_password: 'x' })).toEqual({ success: false, invalid: true });
    fetchMock.mockResolvedValueOnce(json(400, { error: 'Password must include a number', message: 'Password must include a number' }));
    expect(await resetPasswordAction({ token: 't', new_password: 'x' })).toEqual({
      success: false,
      error: 'Password must include a number',
    });
  });

  it('never logs the token', async () => {
    fetchMock.mockRejectedValue(new Error('down'));
    await previewInvitationAction('sekret');
    await resetPasswordAction({ token: 'sekret', new_password: 'pw' });
    expect(JSON.stringify(warn.mock.calls)).not.toContain('sekret');
  });
});
