// @vitest-environment node
/**
 * Ported from scripts/check-token-crypto.ts, which existed because the repo had
 * no test runner. Same assertions, now gated by CI.
 *
 * jsdom supplies globalThis.crypto (Web Crypto) and atob/btoa, which is what
 * token-crypto.ts is written against — it is Edge-runtime code and must not
 * reach for node:crypto or Buffer.
 */
import { describe, expect, it } from 'vitest';

import { decryptToken, encryptToken } from './token-crypto';

// nosemgrep: generic.secrets.security.detected-jwt-token.detected-jwt-token -- hardcoded fake fixture, not a real token
const FAKE_JWT =
  'eyJhbGciOiJIUzI1NiJ9.eyJpZCI6MSwiZXhwIjoxNzAwMDAwMDAwLCJqdGkiOiJhYmMifQ.sig';

describe('encryptToken', () => {
  it('round-trips a token', async () => {
    const encrypted = await encryptToken(FAKE_JWT);
    await expect(decryptToken(encrypted)).resolves.toBe(FAKE_JWT);
  });

  it('emits the versioned enc1.<iv>.<ciphertext> format', async () => {
    const encrypted = await encryptToken(FAKE_JWT);
    expect(encrypted).toMatch(/^enc1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  });

  it('uses a fresh IV per call', async () => {
    // Identical plaintext must not produce identical cookie values — IV reuse
    // under AES-GCM leaks plaintext and destroys authentication.
    const [a, b] = await Promise.all([encryptToken(FAKE_JWT), encryptToken(FAKE_JWT)]);
    expect(a).not.toBe(b);
  });
});

describe('decryptToken', () => {
  // Every rejection path must resolve to undefined rather than throw: callers
  // read undefined as "unauthenticated" and redirect to login. A throw would
  // surface as a 500 instead.
  it('rejects a legacy plaintext cookie', async () => {
    await expect(decryptToken(FAKE_JWT)).resolves.toBeUndefined();
  });

  it('rejects tampered ciphertext (GCM auth failure)', async () => {
    const encrypted = await encryptToken(FAKE_JWT);
    // Flip the first char after the first '.': all data bits (the last base64
    // chars can be padding bits that decode to the same bytes).
    const at = encrypted.indexOf('.') + 1;
    const tampered = encrypted.slice(0, at) + (encrypted[at] === 'A' ? 'B' : 'A') + encrypted.slice(at + 1);
    await expect(decryptToken(tampered)).resolves.toBeUndefined();
  });

  it('rejects malformed base64', async () => {
    await expect(decryptToken('enc1.not.base64!!')).resolves.toBeUndefined();
  });

  it('rejects undefined and empty input', async () => {
    await expect(decryptToken(undefined)).resolves.toBeUndefined();
    await expect(decryptToken('')).resolves.toBeUndefined();
  });

  it('rejects a value with the wrong number of segments', async () => {
    await expect(decryptToken('enc1.onlyonesegment')).resolves.toBeUndefined();
  });
});
