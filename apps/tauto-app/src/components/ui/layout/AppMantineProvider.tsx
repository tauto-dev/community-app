'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { MantineProvider } from '@mantine/core';
import { ACCENT_COOKIE, isAccent } from '@tauto/ui/theme';
import { DEFAULT_ACCENT } from '@tauto/ui/tokens';
import { cssVariablesResolver, theme } from '../../../theme';
import { isBrandPath } from './brandSurface';

/**
 * The root MantineProvider. On brand pages (brandSurface.ts) it forces the dark
 * scheme and drops the visitor's accent; leaving them restores both. The
 * pre-paint half is BRAND_SCHEME_SCRIPT in the root layout.
 */
export function AppMantineProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const brand = isBrandPath(pathname);

  // Client-side navigation: the head script only ran on the first load.
  useEffect(() => {
    const root = document.documentElement;
    if (brand) {
      root.removeAttribute('data-accent');
      return;
    }
    const match = document.cookie.match(new RegExp(`(?:^|; )${ACCENT_COOKIE}=([^;]+)`));
    const accent = match ? decodeURIComponent(match[1]!) : null;
    if (isAccent(accent) && accent !== DEFAULT_ACCENT) root.setAttribute('data-accent', accent);
  }, [brand]);

  return (
    <MantineProvider
      theme={theme}
      defaultColorScheme="light"
      forceColorScheme={brand ? 'dark' : undefined}
      cssVariablesResolver={cssVariablesResolver}
    >
      {children}
    </MantineProvider>
  );
}
