'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion, useIntersection } from '@mantine/hooks';

interface AnimatedCounterProps {
  /** Target value to count up to */
  value: number;
  /** Duration in ms (default: 800) */
  duration?: number;
  /** Format function for display (default: toLocaleString) */
  format?: (n: number) => string;
  /** CSS class for the rendered span */
  className?: string;
}

/**
 * Animated count-up display. Counts from 0 to `value` using
 * an ease-out curve. Only starts when the element enters the viewport.
 * Respects prefers-reduced-motion.
 */
export function AnimatedCounter({
  value,
  duration = 800,
  format = (n) => n.toLocaleString(),
  className,
}: AnimatedCounterProps) {
  const [display, setDisplay] = useState(0);
  // Only ever read inside effects, never in the rendered JSX — a ref avoids
  // forcing a render every time visibility is (re)detected.
  const hasIntersectedRef = useRef(false);
  const reducedMotion = useReducedMotion();
  const rafRef = useRef<number>(0);
  const { ref, entry } = useIntersection({ threshold: 0.3 });

  useEffect(() => {
    if (entry?.isIntersecting) {
      hasIntersectedRef.current = true;
    }
    if (!hasIntersectedRef.current) return;

    if (reducedMotion || value === 0) {
      setDisplay(value);
      return;
    }

    const start = performance.now();
    const from = 0;
    const to = value;

    function tick(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (to - from) * eased));

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [entry?.isIntersecting, value, duration, reducedMotion]);

  // The count-up waits for the viewport and starts from 0; assistive tech and
  // anything reading the page before then get the real value.
  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{format(display)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
