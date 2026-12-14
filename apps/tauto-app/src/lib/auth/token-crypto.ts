/**
 * JWT cookie encryption (AES-256-GCM via Web Crypto).
 *
 * The `jwt` cookie stores the encrypted token so a leaked cookie value is
 * useless without the server-side JWT_COOKIE_ENC_KEY. The Bearer header sent
 * to the APIs always carries the decrypted (plain signed) JWT.
 *
 * Edge-compatible on purpose: proxy.ts middleware runs in the Edge runtime,
 * so only globalThis.crypto and atob/btoa are used — no node:crypto, no Buffer.
 */

import { env } from '@/config/env';

/** Versioned format marker: `enc1.<b64url(iv)>.<b64url(ciphertext||tag)>` */
const ENC_PREFIX = 'enc1.';
const IV_BYTES = 12;

function b64urlEncode(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64Decode(value: string): Uint8Array {
  const b64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

let keyPromise: Promise<CryptoKey> | null = null;

function getKey(): Promise<CryptoKey> {
  if (!keyPromise) {
    const raw = env.JWT_COOKIE_ENC_KEY;
    if (!raw) {
      // Unreachable in practice: env.ts sets envError when the key is missing
      // and middleware 500-gates every request before auth code runs.
      throw new Error('JWT_COOKIE_ENC_KEY is not configured');
    }
    keyPromise = crypto.subtle.importKey(
      'raw',
      b64Decode(raw).buffer as ArrayBuffer,
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
  }
  return keyPromise;
}

/**
 * Encrypt a JWT for cookie storage. Fresh random IV per call, so two
 * encryptions of the same token produce different cookie values.
 */
export async function encryptToken(token: string): Promise<string> {
  const key = await getKey();
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(token),
  );
  return `${ENC_PREFIX}${b64urlEncode(iv)}.${b64urlEncode(new Uint8Array(ciphertext))}`;
}

/**
 * Decrypt a cookie value back to the JWT. Returns undefined — never throws —
 * on missing input, legacy plaintext (no `enc1.` prefix), malformed base64,
 * or GCM auth failure (tampering / rotated key). Callers treat undefined as
 * "unauthenticated".
 */
export async function decryptToken(value: string | undefined): Promise<string | undefined> {
  if (!value || !value.startsWith(ENC_PREFIX)) return undefined;
  const [ivPart, ciphertextPart, ...rest] = value.slice(ENC_PREFIX.length).split('.');
  if (ivPart === undefined || ciphertextPart === undefined || rest.length > 0) return undefined;
  try {
    const key = await getKey();
    const iv = b64Decode(ivPart);
    const ciphertext = b64Decode(ciphertextPart);
    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      key,
      ciphertext.buffer as ArrayBuffer,
    );
    return new TextDecoder().decode(plaintext);
  } catch {
    return undefined;
  }
}
