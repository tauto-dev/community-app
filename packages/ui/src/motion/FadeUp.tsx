import { cn } from '../utils/cn';
import type { CSSProperties, ReactNode } from 'react';

interface FadeUpProps {
  children: ReactNode;
  /** 0-based stagger index — each step adds 60 ms to the delay */
  index?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Wraps children in a fade-up entrance animation.
 * Pass `index` for staggered lists (0, 1, 2 …).
 * Animation is suppressed automatically by `prefers-reduced-motion`.
 */
export function FadeUp({ children, index = 0, className, style }: FadeUpProps) {
  return (
    <div
      className={cn('motion-safe:animate-fade-up', className)}
      style={{ animationDelay: `${index * 60}ms`, ...style }}
    >
      {children}
    </div>
  );
}
