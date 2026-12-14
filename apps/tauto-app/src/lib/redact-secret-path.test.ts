import { describe, expect, it } from 'vitest';
import { redactSecretPath } from './redact-secret-path';

describe('redactSecretPath', () => {
  it.each([
    ['/authentication/invite/abc123', '/authentication/invite/[redacted]'],
    ['/authentication/reset/abc123', '/authentication/reset/[redacted]'],
    ['/authentication/reset/abc123/', '/authentication/reset/[redacted]/'],
    ['/authentication/invite/abc?x=1#h', '/authentication/invite/[redacted]?x=1#h'],
    ['https://app.test/authentication/invite/abc', 'https://app.test/authentication/invite/[redacted]'],
  ])('%s', (input, out) => expect(redactSecretPath(input)).toBe(out));

  it('leaves other paths alone', () => {
    for (const p of ['/authentication/login', '/core/invitations', '/authentication/invite', '/']) {
      expect(redactSecretPath(p)).toBe(p);
    }
  });
});
