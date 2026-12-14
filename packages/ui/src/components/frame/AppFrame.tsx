'use client';

import { AppShell, Box, Burger, Group, Stack } from '@mantine/core';
import { useDisclosure, useElementSize, useMediaQuery } from '@mantine/hooks';
import { usePathname } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { Logo } from '../Logo';
import { FrameNavItems, type FrameNavItem } from './FrameNav';

const HEADER_HEIGHT = 60;

export interface AppFrameProps {
  children: ReactNode;
  /** Sidebar links, top group. */
  navigationItems?: FrameNavItem[];
  /** Sidebar groups pinned to the bottom (settings, account). */
  bottomNavigationItems?: FrameNavItem[];
  /** Where the logo leads. */
  logoHref: string;
  logoLabel?: string;
  /** A customer's own logo, in place of the Tauto mark. */
  logoSrc?: string;
  /** Beside the logo (e.g. an environment badge). */
  headerStart?: ReactNode;
  /** Right side of the header: the account menu. */
  headerEnd?: ReactNode;
  /** A bar above the header (session, billing...) and its height. */
  banner?: ReactNode;
  bannerHeight?: number;
  /** Full-width strip above the page content (e.g. the namespace selector). */
  topBar?: ReactNode;
  footer?: ReactNode;
}

/**
 * The signed-in frame of both apps: header (logo, account menu), sidebar,
 * optional banner / top bar / footer. The browser window is the only scroller:
 * header, sidebar and footer are fixed, the top bar sticks under the header,
 * and `--app-frame-top` (header + top bar) is where sticky content should pin.
 */
export function AppFrame({
  children,
  navigationItems = [],
  bottomNavigationItems = [],
  logoHref,
  logoLabel = 'Tauto home',
  logoSrc,
  headerStart,
  headerEnd,
  banner,
  bannerHeight = 0,
  topBar,
  footer,
}: AppFrameProps) {
  const [opened, { toggle, close }] = useDisclosure();
  const pathname = usePathname();
  // On small screens the closed menu is only moved off-screen; inert keeps
  // its links out of the tab order and away from screen readers.
  const isMobile = useMediaQuery('(max-width: 48em)');
  const navHidden = Boolean(isMobile) && !opened;
  useEffect(close, [pathname, close]);
  const { ref: topBarRef, height: topBarHeight } = useElementSize();

  return (
    <AppShell
      header={{ height: HEADER_HEIGHT + (banner ? bannerHeight : 0) }}
      footer={footer ? { height: { base: 80, sm: 50 } } : undefined}
      navbar={{ width: 200, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[1000] focus:rounded-md focus:border-2 focus:border-line-focus focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <AppShell.Header style={{ viewTransitionName: 'tauto-header' }}>
        <div className="flex flex-col h-full">
          {banner}
          <div className="flex-1 min-h-0">
            <Group
              h="100%"
              justify="space-between"
              align="center"
              gap="md"
              pr="md"
              wrap="nowrap"
              style={{ paddingLeft: 'calc(var(--mantine-spacing-md) + var(--mantine-spacing-sm))' }}
            >
              <Group gap="sm" align="center" wrap="nowrap">
                <Burger
                  opened={opened}
                  onClick={toggle}
                  hiddenFrom="sm"
                  size="sm"
                  aria-label="Toggle navigation"
                  aria-expanded={opened}
                  aria-controls="app-frame-nav"
                />
                <Logo variant="mark" src={logoSrc} href={logoHref} height={32} priority ariaLabel={logoLabel} />
                {headerStart}
              </Group>
              {headerEnd}
            </Group>
          </div>
        </div>
      </AppShell.Header>

      <AppShell.Navbar
        p="md"
        id="app-frame-nav"
        component="nav"
        aria-label="Main"
        inert={navHidden}
        style={{ viewTransitionName: 'tauto-navbar' }}
      >
        <Stack justify="space-between" style={{ height: '100%' }}>
          <Box className="min-h-0 overflow-y-auto">
            <FrameNavItems items={navigationItems} pathname={pathname} placement="top" />
          </Box>
          <Box>
            <FrameNavItems items={bottomNavigationItems} pathname={pathname} placement="bottom" />
          </Box>
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main
        className="flex flex-col"
        style={{ ['--app-frame-top' as string]: `calc(var(--app-shell-header-offset, 0rem) + ${topBarHeight}px)` }}
      >
        {topBar && (
          <div
            ref={topBarRef}
            className="sticky z-[5] flex-none mt-[-1rem] mr-[-1rem] mb-[0.5rem] ml-[-1rem] bg-surface-page"
            style={{ top: 'var(--app-shell-header-offset, 0rem)', viewTransitionName: 'tauto-ns-selector' }}
          >
            {topBar}
          </div>
        )}
        <div id="main" tabIndex={-1} className="flex-1">
          {children}
        </div>
      </AppShell.Main>

      {footer && (
        <AppShell.Footer style={{ viewTransitionName: 'tauto-footer' }}>{footer}</AppShell.Footer>
      )}
    </AppShell>
  );
}
