import { cn } from '@/lib/theme/utils';
import type { CSSProperties } from 'react';

/**
 * Named for intent, not for a hue. The old names ('violet' / 'blue' / 'purple')
 * described raw Tailwind palettes this component is not allowed to use — and
 * once the colours moved onto brand tokens those names would have been lies.
 */
type OrbVariant = 'brand' | 'cool' | 'warm';
type OrbSize = 'sm' | 'md' | 'lg';

interface GradientOrbProps {
  variant?: OrbVariant;
  size?: OrbSize;
  className?: string;
  style?: CSSProperties;
}

const sizeMap: Record<OrbSize, string> = {
  sm: 'w-[200px] h-[200px]',
  md: 'w-[350px] h-[350px]',
  lg: 'w-[500px] h-[500px]',
};

// Brand-scale only. `secondary` shades 300+ collide with the error red, so the
// warm variant stays at 200 — the range the design system marks safe in app UI.
const variantMap: Record<OrbVariant, string> = {
  brand:
    'bg-gradient-to-br from-brand-400/30 via-brand-500/20 to-brand-300/15 dark:from-brand-500/20 dark:via-brand-600/15 dark:to-brand-400/10',
  cool:
    'bg-gradient-to-br from-brand-300/25 via-brand-400/20 to-brand-500/15 dark:from-brand-400/15 dark:via-brand-500/12 dark:to-brand-600/8',
  warm:
    'bg-gradient-to-br from-secondary-200/25 via-secondary-100/20 to-brand-400/15 dark:from-secondary-200/12 dark:via-brand-500/12 dark:to-brand-600/8',
};

/**
 * Decorative animated gradient orb for modern SaaS-style backgrounds.
 * Uses CSS animation for GPU-friendly drift. Purely decorative (no layout impact).
 * Animation suppressed by `prefers-reduced-motion`.
 */
export function GradientOrb({
  variant = 'brand',
  size = 'md',
  className,
  style,
}: GradientOrbProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'absolute rounded-full blur-3xl motion-safe:animate-gradient-drift pointer-events-none',
        sizeMap[size],
        variantMap[variant],
        className
      )}
      style={style}
    />
  );
}
