'use client';

import { NavLink } from '@mantine/core';
import Link from 'next/link';
import type { IconType } from 'react-icons';

export interface FrameNavItem {
  icon?: IconType;
  label: string;
  link?: string;
  subItems?: FrameNavItem[];
}

/** A link owns its sub-pages: `/users` is active on `/users/42`. */
export function matchPath(basePath: string | undefined, currentPath: string | undefined): boolean {
  return (
    !!basePath &&
    !!currentPath &&
    (currentPath === basePath || currentPath.startsWith(`${basePath}/`))
  );
}

const SUB_ITEM_CLASSES = {
  top: {
    root: 'bg-transparent data-[active]:bg-transparent hover:bg-surface-2 data-[active]:hover:bg-surface-2 dark:data-[active]:hover:bg-surface-2',
    label: 'data-[active]:text-brand-600 dark:data-[active]:text-brand-400',
    section: 'data-[active]:text-brand-600 dark:data-[active]:text-brand-400',
    chevron: 'data-[active]:text-brand-600 dark:data-[active]:text-brand-400',
  },
  bottom: {
    root: 'bg-transparent data-[active]:bg-transparent hover:bg-surface-2 data-[active]:hover:bg-surface-2',
    label: 'data-[active]:text-brand-600',
    section: 'data-[active]:text-brand-600',
    chevron: 'data-[active]:text-brand-600',
  },
};

function SubItem({ item, pathname, placement }: { item: FrameNavItem; pathname: string; placement: 'top' | 'bottom' }) {
  const active = matchPath(item.link, pathname);
  return (
    <NavLink
      component={item.link ? Link : undefined}
      active={active}
      aria-current={active ? 'page' : undefined}
      label={item.label}
      href={item.link as string}
      leftSection={item.icon ? <item.icon size="1rem" aria-hidden /> : undefined}
      childrenOffset={28}
      variant="subtle"
      classNames={SUB_ITEM_CLASSES[placement]}
    />
  );
}

/**
 * One sidebar group. Top items link (or fold their sub-items); bottom items
 * only fold (e.g. "Settings" over "My account").
 */
export function FrameNavItems({
  items,
  pathname,
  placement,
}: {
  items: FrameNavItem[];
  pathname: string;
  placement: 'top' | 'bottom';
}) {
  return items.map((item) => {
    const isItemActive = placement === 'top' && matchPath(item.link, pathname);
    const isChildActive = item.subItems?.some((sub) => matchPath(sub.link, pathname)) ?? false;
    const linked = placement === 'top' && item.link;
    return (
      <NavLink
        component={linked ? Link : undefined}
        active={isItemActive || isChildActive}
        aria-current={isItemActive ? 'page' : undefined}
        key={item.label}
        label={item.label}
        href={linked ? (item.link as string) : (undefined as unknown as string)}
        leftSection={item.icon ? <item.icon size="1rem" aria-hidden /> : undefined}
        childrenOffset={28}
        defaultOpened={isChildActive}
        variant="subtle"
      >
        {item.subItems?.map((sub) => (
          <SubItem key={sub.label} item={sub} pathname={pathname} placement={placement} />
        ))}
      </NavLink>
    );
  });
}
