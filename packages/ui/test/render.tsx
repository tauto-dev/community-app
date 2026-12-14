import { MantineProvider } from '@mantine/core';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';

/** Render inside the Mantine provider every shared component expects; `rerender` keeps it. */
export function wrap(ui: ReactNode) {
  const result = render(<MantineProvider>{ui}</MantineProvider>);
  return { ...result, rerender: (next: ReactNode) => result.rerender(<MantineProvider>{next}</MantineProvider>) };
}
