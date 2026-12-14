// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { PAYMENT_ORIGINS } from '@/edition/csp';
import { contentSecurityPolicy, originOf } from './csp';

describe('contentSecurityPolicy', () => {
  it('runs scripts only with the nonce, never inline', () => {
    const csp = contentSecurityPolicy('abc', false);
    expect(csp).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic';");
    expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/);
    expect(csp).not.toContain('unsafe-eval');
  });

  it('allows the telemetry origins', () => {
    const csp = contentSecurityPolicy('abc', false, originOf('https://otel.example.com:4318/v1/traces'));
    expect(csp).toMatch(/connect-src 'self' [^;]*https:\/\/otel\.example\.com:4318;/);
  });

  it('opens exactly the payment origins the edition gives', () => {
    const csp = contentSecurityPolicy('abc', false);
    for (const origin of [...PAYMENT_ORIGINS.img, ...PAYMENT_ORIGINS.connect, ...PAYMENT_ORIGINS.frame]) {
      expect(csp).toContain(origin);
    }
  });

  it('opens no payment origin when the edition has none (community)', async () => {
    vi.resetModules();
    vi.doMock('@/edition/csp', () => ({ PAYMENT_ORIGINS: { img: [], connect: [], frame: [] } }));
    const { contentSecurityPolicy: community } = await import('./csp');
    const csp = community('abc', false);
    vi.doUnmock('@/edition/csp');
    expect(csp).not.toMatch(/stripe/i);
    expect(csp).toContain("frame-src 'none'");
    expect(csp).toContain("connect-src 'self';");
  });

  it('ignores an unset or malformed endpoint', () => {
    expect(originOf(undefined)).toEqual([]);
    expect(originOf('')).toEqual([]); // empty DSN (community image): no GlitchTip origin
    expect(originOf('not a url')).toEqual([]);
  });
});
