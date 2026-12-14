/**
 * Chrome aborts a view transition whose DOM update takes longer than ~4s
 * (slow route compile or API fetch) and rejects its promises. The library
 * never handles them, so a namespace switch surfaced a TimeoutError even
 * though navigation still completed.
 */
import { render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import SafeViewTransitions from './SafeViewTransitions';

const doc = document as unknown as { startViewTransition?: unknown };

afterEach(() => {
  delete doc.startViewTransition;
});

it('handles aborted namespace-switch transitions', async () => {
  const timeout = () => Promise.reject(new DOMException('timeout', 'TimeoutError'));
  doc.startViewTransition = vi.fn(() => ({
    ready: timeout(),
    finished: timeout(),
    updateCallbackDone: timeout(),
    skipTransition: () => {},
  }));
  const unhandled = vi.fn();
  process.on('unhandledRejection', unhandled);

  const { unmount } = render(<SafeViewTransitions />);
  document.documentElement.dataset.nsSwitch = 'true';
  document.startViewTransition(() => {});
  await new Promise((resolve) => setTimeout(resolve, 0));

  process.off('unhandledRejection', unhandled);
  unmount();
  expect(unhandled).not.toHaveBeenCalled();
});
