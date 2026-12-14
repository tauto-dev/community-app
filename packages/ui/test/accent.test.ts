import { afterEach, describe, expect, it } from 'vitest';

import { ACCENT_COOKIE, accentScript, applyAccent, currentAccent, generateRootCss } from '../src/theme';
import { themes } from '../src/tokens';

const root = document.documentElement;
const clearCookie = () => { document.cookie = `${ACCENT_COOKIE}=; path=/; max-age=0`; };

afterEach(() => {
  root.removeAttribute('data-accent');
  clearCookie();
});

describe('accent CSS', () => {
  const css = generateRootCss();

  it('redefines the palette per non-default triplet only', () => {
    expect(css).toContain(`:root[data-accent="ultraviolet"] {\n  --color-brand-50: ${themes.ultraviolet.brand[0]};`);
    expect(css).toContain(`--signal: ${themes.rose.triplet.signal};`);
    expect(css).toContain(`--nd-page: ${themes.ocean.triplet.base};`);
    expect(css).not.toContain('data-accent="lime"');
  });

  it('fills primary components with the signal and base-coloured labels', () => {
    expect(css).toContain('--mantine-primary-color-filled: var(--signal);');
    expect(css).toContain('--mantine-primary-color-contrast: var(--on-signal);');
  });

  it('pins the landing tokens to the default triplet', () => {
    expect(css).toContain(`--lp-lime: ${themes.lime.triplet.signal};`);
    expect(css).toContain(`--lp-black: ${themes.lime.triplet.base};`);
  });

  it('draws Mantine focus rings in the scheme-aware focus colour', () => {
    expect(css).toContain(':root .mantine-focus-auto:focus-visible, :root .mantine-focus-always:focus {\n  outline-color: var(--border-focus);');
  });

  it('derives brand roles from the brand variables, not hex', () => {
    expect(css).toContain('--text-brand:       var(--color-brand-600);');
    expect(css).toContain('--color-secondary-500: var(--color-brand-500);');
  });
});

describe('accentScript', () => {
  // Runs the inline <head> script as the browser would.
  const run = () => new Function(accentScript())();

  it('applies a valid accent cookie before paint', () => {
    document.cookie = `${ACCENT_COOKIE}=ultraviolet; path=/`;
    run();
    expect(root.getAttribute('data-accent')).toBe('ultraviolet');
  });

  it('ignores unknown values', () => {
    document.cookie = `${ACCENT_COOKIE}=%22%3E%3Cscript%3E; path=/`;
    run();
    expect(root.hasAttribute('data-accent')).toBe(false);
  });
});

describe('applyAccent', () => {
  it('sets the attribute and cookie, and clears the attribute for the default', () => {
    applyAccent('glacier');
    expect(currentAccent()).toBe('glacier');
    expect(document.cookie).toContain(`${ACCENT_COOKIE}=glacier`);
    applyAccent('lime');
    expect(root.hasAttribute('data-accent')).toBe(false);
    expect(currentAccent()).toBe('lime');
  });
});
