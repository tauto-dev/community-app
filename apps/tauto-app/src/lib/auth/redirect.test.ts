// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { loginCallbackPath, sanitizePostLoginRedirect } from './redirect';

describe('loginCallbackPath', () => {
  it('keeps the query string, whichever form it comes in', () => {
    expect(loginCallbackPath('/core/a/workspace/kubernetes/edit', '?runner=kind-b'))
      .toBe('/core/a/workspace/kubernetes/edit?runner=kind-b');
    expect(loginCallbackPath('/core/a/runs', 'runner=eu&page=2')).toBe('/core/a/runs?runner=eu&page=2');
  });

  it('is just the path when there is no query', () => {
    expect(loginCallbackPath('/core/a/runs', '')).toBe('/core/a/runs');
    expect(loginCallbackPath('/core/a/runs', '?')).toBe('/core/a/runs');
  });

  it('survives the post-login sanitizer intact', () => {
    const callback = loginCallbackPath('/core/a/workspace/kubernetes/edit', '?runner=kind-b');
    expect(sanitizePostLoginRedirect(callback)).toBe(callback);
  });
});

describe('sanitizePostLoginRedirect', () => {
  it('lets the MCP consent page through, query included', () => {
    expect(sanitizePostLoginRedirect('/authentication/mcp/consent?request=abc'))
      .toBe('/authentication/mcp/consent?request=abc');
  });

  it('still blocks the rest of the auth area', () => {
    expect(sanitizePostLoginRedirect('/authentication/login')).toBe('/core');
    expect(sanitizePostLoginRedirect('/authentication/mcp/consent/../../login')).toBe('/core');
  });
});

describe('sanitizePostLoginRedirect: SSO gate', () => {
  it('returns to a namespace SSO gate after login (SCIM seat emails link there)', () => {
    expect(sanitizePostLoginRedirect('/authentication/sso?namespace=acme')).toBe(
      '/authentication/sso?namespace=acme',
    );
  });

  it('still refuses other auth pages', () => {
    expect(sanitizePostLoginRedirect('/authentication/login')).not.toBe('/authentication/login');
  });
});
