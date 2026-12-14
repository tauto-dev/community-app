/**
 * Test render helper.
 *
 * Every component in this app renders under MantineProvider and reads the
 * project theme, so rendering one bare produces context errors that have
 * nothing to do with the behaviour under test.
 */
import { MantineProvider } from '@mantine/core';
import { render as rtlRender, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';

import { theme } from '@/theme';

function Providers({ children }: { children: ReactNode }) {
  return <MantineProvider theme={theme}>{children}</MantineProvider>;
}

export function render(ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) {
  return rtlRender(ui, { wrapper: Providers, ...options });
}

export * from '@testing-library/react';
export { userEvent } from '@testing-library/user-event';
