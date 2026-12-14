// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/config/env', () => ({ env: { ROOT_API_URL: 'http://api', INTERNAL_SHARED_SECRET: 's' } }));

import { getApiConfig } from './root-config';

afterEach(() => vi.unstubAllGlobals());

describe('getApiConfig', () => {
  it('falls back to cloud with registration open when the fetch throws', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    const cfg = await getApiConfig();
    expect(cfg.edition).toBe('cloud');
    expect(cfg.registration_open).toBe(true);
  });

  it('keeps cloud defaults when an older API omits the edition fields', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ billing_enabled: true }))));
    const cfg = await getApiConfig();
    expect(cfg.edition).toBe('cloud');
    expect(cfg.registration_open).toBe(true);
    expect(cfg.billing_enabled).toBe(true);
  });

  it('passes through a community answer', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ edition: 'community', registration_open: false }))),
    );
    const cfg = await getApiConfig();
    expect(cfg.edition).toBe('community');
    expect(cfg.registration_open).toBe(false);
  });
});
