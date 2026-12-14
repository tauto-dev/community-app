// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/config/env', () => ({ isProduction: true }));

import { parseBackendSessionCookie } from './backend-cookie';

describe('parseBackendSessionCookie', () => {
  it('keeps the name, value and lifetime, and always sets the protective flags', () => {
    const cookie = parseBackendSessionCookie(
      'session=abc.def=; Path=/; HttpOnly; Max-Age=86400; SameSite=lax',
    );

    expect(cookie).toEqual({
      name: 'session',
      value: 'abc.def=',
      options: { path: '/', secure: true, httpOnly: true, sameSite: 'lax', maxAge: 86400 },
    });
  });

  it('keeps an Expires date', () => {
    const cookie = parseBackendSessionCookie('session=abc; Expires=Wed, 01 Jan 2031 00:00:00 GMT');

    expect(cookie?.options.expires?.toISOString()).toBe('2031-01-01T00:00:00.000Z');
  });

  it.each([null, undefined, '', 'no-equals-sign', '=novalue', 'session=; Max-Age=0'])(
    'forwards nothing for %j',
    (header) => {
      expect(parseBackendSessionCookie(header)).toBeNull();
    },
  );
});
