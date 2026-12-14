import { afterEach, describe, expect, it, vi } from 'vitest';

async function load(vars: Record<string, string>) {
  vi.resetModules();
  vi.unstubAllEnvs();
  const base = { JWT_COOKIE_ENC_KEY: btoa('x'.repeat(32)), INTERNAL_SHARED_SECRET: 's', ...vars };
  for (const [k, v] of Object.entries(base)) vi.stubEnv(k, v);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const envMod = await import('./env');
  const cfg = await import('./app.config');
  return { envError: envMod.envError, url: cfg.config.app.url };
}

describe('empty NEXT_PUBLIC_* (community image bakes them as "")', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('boots and takes the app URL from APP_URL', async () => {
    const { envError, url } = await load({
      NEXT_PUBLIC_APP_URL: '',
      NEXT_PUBLIC_SENTRY_DSN: '',
      NEXT_PUBLIC_OTEL_EXPORTER_OTLP_ENDPOINT: '',
      OTEL_EXPORTER_OTLP_ENDPOINT: '',
      MCP_SERVER_URL: '',
      ROOT_PUBLIC_URL: '',
      APP_URL: 'https://tauto.example.com',
    });
    expect(envError).toBeNull();
    expect(url).toBe('https://tauto.example.com');
  });

  it('still rejects a malformed non-empty URL', async () => {
    expect((await load({ NEXT_PUBLIC_SENTRY_DSN: 'nope' })).envError).toMatch(/SENTRY/);
  });
});
