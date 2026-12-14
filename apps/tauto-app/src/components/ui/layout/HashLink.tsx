'use client';

import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';

interface HashLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Same-page anchor, e.g. "#pricing". */
  href: string;
  children: ReactNode;
}

/**
 * Same-page anchor link that scrolls even when the hash is already current.
 *
 * Browsers only scroll on a hash *change*. Once the URL is `/#proof`, clicking
 * another link to `#proof` fires no navigation and nothing moves — so an anchor
 * appears to work the first time and be dead every time after. `next/link` has
 * the same problem for same-route hashes, with the extra twist that it
 * intercepts the click entirely.
 *
 * Scrolling explicitly on click sidesteps both. `scrollIntoView()` is called
 * with no behavior argument on purpose: it then inherits CSS `scroll-behavior`,
 * which tailwind.css sets to `smooth` normally and `auto` under
 * prefers-reduced-motion. Verified to work with Lenis smooth-scroll active.
 */
export function HashLink({ href, children, onClick, ...rest }: HashLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    // Let the browser handle modified clicks (new tab, new window, download).
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    const target = document.getElementById(href.slice(1));
    if (!target) return; // Unknown anchor — leave default behaviour alone.

    event.preventDefault();
    target.scrollIntoView();
    // Keep the URL shareable without triggering a navigation.
    window.history.replaceState(null, '', href);
  }

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
