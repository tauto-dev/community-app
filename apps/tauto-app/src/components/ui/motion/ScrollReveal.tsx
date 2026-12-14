'use client';

import { useReducedMotion, useIntersection } from '@mantine/hooks';
import { Box } from '@mantine/core';
import { useState, useEffect, type CSSProperties, type ReactNode } from 'react';

type RevealAnimation =
  | 'reveal-fade-up'
  | 'reveal-blur-in'
  | 'reveal-scale-in'
  | 'reveal-slide-left'
  | 'reveal-slide-right'
  | 'reveal-pop-in';

// Tailwind's JIT only emits classes it finds as literal text in a source file, so this
// name can never be interpolated. Typing it as Record<RevealAnimation, string> makes tsc
// reject any variant added to the union without its matching literal here.
const ANIMATION_CLASS: Record<RevealAnimation, string> = {
  'reveal-fade-up': 'motion-safe:animate-reveal-fade-up',
  'reveal-blur-in': 'motion-safe:animate-reveal-blur-in',
  'reveal-scale-in': 'motion-safe:animate-reveal-scale-in',
  'reveal-slide-left': 'motion-safe:animate-reveal-slide-left',
  'reveal-slide-right': 'motion-safe:animate-reveal-slide-right',
  'reveal-pop-in': 'motion-safe:animate-reveal-pop-in',
};

interface ScrollRevealProps {
  children: ReactNode;
  /** 0-based stagger index — each step adds `staggerMs` to the animation delay */
  index?: number;
  /** Milliseconds between stagger steps (default: 60) */
  staggerMs?: number;
  /** Which CSS animation to play (default: reveal-fade-up) */
  animation?: RevealAnimation;
  /** Extra delay in ms added before the stagger (default: 0) */
  delayMs?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Wraps children in a scroll-triggered CSS entrance animation.
 * Uses a single IntersectionObserver. Animation fires once, then latches visible.
 * Pass `index` for staggered lists (0, 1, 2 …).
 * Animation is suppressed when `prefers-reduced-motion` is active.
 *
 * Children are never pre-hidden. The `reveal-*` keyframes already start at opacity 0
 * with `animation-fill-mode: both`, so a separate hidden state bought nothing — and
 * because Mantine's `useReducedMotion()` resolves to `false` on the server, it used to
 * put `opacity-0` in the SSR'd HTML. That made every wrapped heading invisible without
 * JS and disqualified it as an LCP candidate. Content now ships visible and the
 * animation is purely a post-hydration enhancement.
 */
export function ScrollReveal({
  children,
  index = 0,
  staggerMs = 60,
  animation = 'reveal-fade-up',
  delayMs = 0,
  className,
  style,
}: ScrollRevealProps) {
  const reducedMotion = useReducedMotion();
  const [hasBeenVisible, setHasBeenVisible] = useState(false);
  const { ref, entry } = useIntersection({ threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  useEffect(() => {
    if (entry?.isIntersecting) {
      setHasBeenVisible(true);
    }
  }, [entry?.isIntersecting]);

  if (reducedMotion) {
    return (
      <Box ref={ref} className={className} style={style}>
        {children}
      </Box>
    );
  }

  return (
    <Box
      ref={ref}
      className={[hasBeenVisible ? ANIMATION_CLASS[animation] : undefined, className]
        .filter(Boolean)
        .join(' ')}
      style={{
        animationDelay: `${delayMs + index * staggerMs}ms`,
        animationFillMode: 'both',
        ...style,
      }}
    >
      {children}
    </Box>
  );
}
