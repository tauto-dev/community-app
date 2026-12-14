import { afterEach, describe, expect, it } from 'vitest';
import { BRAND_SCHEME_SCRIPT, isBrandPath } from './brandSurface';

const root = document.documentElement;

afterEach(() => {
  root.removeAttribute('data-mantine-color-scheme');
  root.removeAttribute('data-accent');
  window.history.replaceState(null, '', '/');
});

describe('brand surface', () => {
  // The head script and isBrandPath must agree on every path.
  it.each(['/', '/authentication/login', '/authentication/register', '/core/acme', '/legal/terms'])('%s', (path) => {
    window.history.replaceState(null, '', path);
    root.setAttribute('data-mantine-color-scheme', 'light');
    root.setAttribute('data-accent', 'ocean');
    new Function(BRAND_SCHEME_SCRIPT)();

    const brand = isBrandPath(path);
    expect(brand).toBe(path === '/' || path.startsWith('/authentication'));
    expect(root.getAttribute('data-mantine-color-scheme')).toBe(brand ? 'dark' : 'light');
    expect(root.hasAttribute('data-accent')).toBe(!brand);
  });
});
