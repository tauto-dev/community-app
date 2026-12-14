import { describe, expect, it } from 'vitest';

import { TENANT_API_ENDPOINTS } from './constants';

// The namespace comes from the URL; unencoded, "a&x=1" would add a parameter
// to a tenant API call made with the user's token.
describe('tenant endpoint builders', () => {
  it.each([
    ['topologyEvents', TENANT_API_ENDPOINTS.topologyEvents('a&x=1')],
    ['topology', TENANT_API_ENDPOINTS.topology('a&x=1')],
    ['projects', TENANT_API_ENDPOINTS.projects('a&x=1')],
  ])('%s encodes the namespace', (_name, url) => {
    expect(url).toContain('namespace=a%26x%3D1');
    expect(new URL(url, 'http://t').searchParams.get('x')).toBeNull();
  });
});
