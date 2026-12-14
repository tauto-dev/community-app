/**
 * Tauto design tokens: the single source of truth for colours, type, radius,
 * spacing, shadows and motion, used by the app (apps/tauto-app).
 * Pure data: no environment, no framework.
 *
 * Propagation: see colors.config.ts (colours) — the same path carries the
 * other tokens: generateRootCss → CSS vars, createTautoTheme → Mantine.
 */

// ─── Color system ─────────────────────────────────────────────────────────────
// Every colour lives in ./colors.config.ts (scales, roles, charts, code, terminal).
export {
  ACCENT_LABELS, ACCENT_NAMES, DEFAULT_ACCENT, brandVar, colors, luminance, mixHex, scales, themes, triplets,
  type Accent, type Colors, type Neutral, type Scale, type ScaleName, type Theme, type Triplet,
} from './colors.config';

// ─── Typography ───────────────────────────────────────────────────────────────
// Font families, type scale, and heading config consumed by Mantine theme and
// emitted as CSS vars by generateRootCss.ts.
// To change the app font: update fontBody / fontDisplay / fontMono here.
export const typography = {
  // Base font stacks — the CSS variable version (e.g. var(--font-geist-sans))
  // is resolved by Next.js font loading and takes precedence at runtime.
  fontBody:    '"Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  fontDisplay: '"Barlow Semi Condensed", "Barlow", -apple-system, sans-serif',
  fontMono:    '"Geist Mono", "JetBrains Mono", "Fira Code", monospace',

  // Type scale (used for --text-* CSS vars and Mantine component overrides)
  scale: {
    xs:   '0.75rem',   // 12px
    sm:   '0.8125rem', // 13px
    base: '0.9375rem', // 15px
    md:   '1rem',      // 16px
    lg:   '1.125rem',  // 18px
    xl:   '1.375rem',  // 22px
    '2xl': '1.75rem',  // 28px
    '3xl': '2.25rem',  // 36px
  },

  // Line-height scale (used for --leading-* CSS vars)
  leading: {
    tight:   '1.25',
    snug:    '1.375',
    normal:  '1.5',
    relaxed: '1.625',
  },

  // Heading config used directly in Mantine theme
  heading: {
    weight: '600',
    sizes: {
      h1: { fontSize: '2.25rem',  lineHeight: '1.2'  },
      h2: { fontSize: '1.75rem',  lineHeight: '1.25' },
      h3: { fontSize: '1.375rem', lineHeight: '1.3'  },
      h4: { fontSize: '1.125rem', lineHeight: '1.35' },
      h5: { fontSize: '1rem',     lineHeight: '1.4'  },
      h6: { fontSize: '0.875rem', lineHeight: '1.4'  },
    },
  },
} as const;

// ─── Radius ───────────────────────────────────────────────────────────────────
// Border-radius scale. Emitted as --radius-* CSS vars + consumed directly by
// Mantine theme radius config.
export const radius = {
  sm:   '4px',
  md:   '6px',
  lg:   '8px',
  xl:   '12px',
  '2xl': '16px',
  full: '9999px',
} as const;

// ─── Spacing ─────────────────────────────────────────────────────────────────
// 4pt spacing scale. Emitted as --space-* CSS vars.
export const spacing = {
  1:  '4px',
  2:  '8px',
  3:  '12px',
  4:  '16px',
  5:  '20px',
  6:  '24px',
  8:  '32px',
  10: '40px',
  12: '48px',
  16: '64px',
  20: '80px',
  24: '96px',
} as const;

// ─── Shadows ─────────────────────────────────────────────────────────────────
// Elevation shadows (colours): colors.config.ts.
export { shadows } from './colors.config';

// ─── Motion ───────────────────────────────────────────────────────────────────
// Easing curves and duration steps. Emitted as --ease-* / --duration-* CSS vars.
export const motion = {
  easing: {
    outQuart:   'cubic-bezier(0.25, 1, 0.5, 1)',
    outExpo:    'cubic-bezier(0.16, 1, 0.3, 1)',
    inQuart:    'cubic-bezier(0.5, 0, 0.75, 0)',
    inOutQuart: 'cubic-bezier(0.76, 0, 0.24, 1)',
  },
  duration: {
    instant: '80ms',
    fast:    '150ms',
    base:    '250ms',
    slow:    '380ms',
    enter:   '340ms',
    exit:    '200ms',
  },
} as const;

// ─── Mantine config ───────────────────────────────────────────────────────────
// Mantine-specific overrides that derive from the design tokens above.
// primaryShade indexes into the brand array (0 = lightest, 9 = darkest).
export const mantineConfig = {
  primaryColor:  'violet' as const,
  primaryShade:  { light: 6, dark: 6 } as const, // the 600 step; filled primary is overridden to the signal (generateRootCss)
  defaultRadius: 'md'    as const,
} as const;
