import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

import { pathname } from './test/router';

// Mantine reads matchMedia on mount (responsive props, color scheme) and jsdom
// does not implement it. Without this stub every Mantine component throws.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
});

// Mantine's Transition/ScrollArea use ResizeObserver, also absent from jsdom.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Next's router-bound modules need the app router; tests use plain elements.
// `pathname.current` (test/router.ts) lets a test choose the current route.
vi.mock('next/navigation', () => ({ usePathname: () => pathname.current }));
vi.mock('next/link', async () => {
  const { createElement } = await import('react');
  return {
    default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) =>
      createElement('a', { href, ...rest }, children),
  };
});
vi.mock('next/image', async () => {
  const { createElement } = await import('react');
  return {
    default: ({ src, alt, priority: _priority, ...rest }: { src: string | { src: string }; alt: string; priority?: boolean }) =>
      createElement('img', { src: typeof src === 'string' ? src : src.src, alt, ...rest }),
  };
});

// Vitest does not auto-clean between tests the way Jest's RTL preset does;
// without this, mounted components leak into the next test's queries.
afterEach(() => {
  cleanup();
});
