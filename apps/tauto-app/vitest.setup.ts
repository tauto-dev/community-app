import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, vi } from 'vitest';

// Server-side tests (route handlers, server actions) opt into the faster node
// environment with `// @vitest-environment node`: no window there.
const isDom = typeof window !== 'undefined';

// Mantine reads matchMedia on mount (responsive props, color scheme) and jsdom
// does not implement it. Without this stub every Mantine component throws.
if (isDom) Object.defineProperty(window, 'matchMedia', {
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

// Mantine's autosize Textarea re-measures when fonts load; jsdom has no
// document.fonts (FontFaceSet).
if (isDom && !('fonts' in document)) {
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { addEventListener: vi.fn(), removeEventListener: vi.fn(), ready: Promise.resolve() },
  });
}

// Mantine's Combobox (Select, Autocomplete) scrolls the active option into
// view; jsdom has no layout, hence no scrollIntoView.
if (isDom) Element.prototype.scrollIntoView ??= () => {};

// CodeMirror measures text with Range#getClientRects / getBoundingClientRect,
// which jsdom does not implement; without them its layout pass logs a TypeError.
if (isDom && typeof Range !== 'undefined') {
  const emptyRect = { x: 0, y: 0, width: 0, height: 0, top: 0, right: 0, bottom: 0, left: 0, toJSON: () => ({}) };
  Range.prototype.getClientRects ??= () =>
    ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] }) as unknown as DOMRectList;
  Range.prototype.getBoundingClientRect ??= () => emptyRect as DOMRect;
}

// Vitest does not auto-clean between tests the way Jest's RTL preset does;
// without this, mounted components leak into the next test's queries.
afterEach(() => {
  cleanup();
});

// A file's last action can start a Mantine transition whose timer outlives the
// file. If it fires after jsdom is torn down, React throws "window is not
// defined" as an unhandled error and the run exits non-zero. Let it fire first.
if (isDom) afterAll(() => new Promise((resolve) => setTimeout(resolve, 400)));
