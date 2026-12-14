import { afterEach, describe, expect, it, vi } from 'vitest';

async function loadUrl() {
  vi.resetModules();
  return (await import('./app.config')).config.app.url;
}

describe('config.app.url', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('prefers the runtime APP_URL over the build-time NEXT_PUBLIC_APP_URL', async () => {
    vi.stubEnv('APP_URL', 'https://tauto.example.org');
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'http://baked.example.com');
    expect(await loadUrl()).toBe('https://tauto.example.org');
  });

  it('falls back to NEXT_PUBLIC_APP_URL when APP_URL is unset', async () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'http://baked.example.com');
    expect(await loadUrl()).toBe('http://baked.example.com');
  });
});
