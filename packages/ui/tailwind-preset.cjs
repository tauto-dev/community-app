/**
 * Tailwind preset of the Tauto design system (no `content`: each app sets its own,
 * including ./node_modules/@tauto/ui/src). Used as `presets: [require('@tauto/ui/tailwind-preset')]`.
 * @type {import('tailwindcss').Config}
 */

// ─── Color dictionaries ────────────────────────────────────────────────────────
// All values are CSS variable references — actual hex values live solely in
// @tauto/ui src/colors.config.ts, injected server-side by generateRootCss().
// Tailwind generates e.g. `.bg-red-500 { background-color: rgb(var(--color-red-500-rgb) / 1) }`.
//
// `theme.colors` is REPLACED (not extended): Tailwind's stock palette is gone,
// every family name resolves to a config scale, so no colour can bypass the
// config. Prefer the semantic classes (bg-surface, text-content-*, border-line,
// bg-status-*) over raw scale steps: only they switch with the colour scheme.

// Scale names emitted by generateRootCss (keys of `scales` in colors.config.ts).
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const scale = (name) =>
  Object.fromEntries(STEPS.map((step) => [step, `rgb(var(--color-${name}-${step}-rgb) / <alpha-value>)`]));

// Tailwind family name → config scale. violet/purple were the legacy brand.
const FAMILIES = {
  brand: 'brand', secondary: 'secondary', blue: 'brand', sky: 'cyan',
  gray: 'gray', slate: 'gray', zinc: 'gray', neutral: 'gray', stone: 'gray',
  red: 'red', rose: 'red', orange: 'orange', amber: 'amber', yellow: 'amber',
  lime: 'lime', green: 'green', emerald: 'green', teal: 'teal', cyan: 'cyan',
  indigo: 'indigo', violet: 'brand', purple: 'brand', fuchsia: 'pink', pink: 'pink',
};
const families = Object.fromEntries(Object.entries(FAMILIES).map(([family, name]) => [family, scale(name)]));

// Semantic surface/background colors — adapt to light/dark automatically
// Usage: bg-surface, bg-surface-2, bg-page, bg-hover
const surface = {
  DEFAULT: 'rgb(var(--bg-surface-rgb) / <alpha-value>)',
  2:       'rgb(var(--bg-surface-2-rgb) / <alpha-value>)',
  3:       'var(--bg-surface-3)',
  page:    'rgb(var(--bg-page-rgb) / <alpha-value>)',
  hover:   'var(--bg-hover)',
  header:  'var(--bg-table-header)',   // table header band (brand-tinted, scheme-aware)
  accent:  'var(--bg-accent-subtle)',  // selected-card / chip fill (scheme-aware)
};

// Semantic text colors
// Usage: text-content-primary, text-content-muted, etc.
const content = {
  primary:   'rgb(var(--text-primary-rgb) / <alpha-value>)',
  secondary: 'rgb(var(--text-secondary-rgb) / <alpha-value>)',
  muted:     'rgb(var(--text-muted-rgb) / <alpha-value>)',
  brand:     'var(--text-brand)',
  inverse:   'var(--text-inverse)',
};

// Semantic border colors
// Usage: border-line, border-line-strong, border-line-focus
const line = {
  DEFAULT: 'rgb(var(--border-default-rgb) / <alpha-value>)',
  strong:  'rgb(var(--border-strong-rgb) / <alpha-value>)',
  focus:   'var(--border-focus)',
  header:  'var(--border-table-header)',   // pairs with bg-surface-header
  accent:  'var(--border-accent-subtle)',  // pairs with bg-surface-accent
};

// Status colors — colors.status in colors.config.ts
// Usage: bg-status-success, text-status-error, border-status-running, etc.
const status = {
  success:  'var(--color-status-success)',
  error:    'var(--color-status-error)',
  running:  'var(--color-status-running)',
  pending:  'var(--color-status-pending)',
  cancelled:'var(--color-status-cancelled)',
  timeout:  'var(--color-status-timeout)',
};

// ─── Config ────────────────────────────────────────────────────────────────────
module.exports = {
  darkMode: ['class', '[data-mantine-color-scheme="dark"]'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      white: 'rgb(var(--color-white-rgb) / <alpha-value>)',
      black: 'rgb(var(--color-black-rgb) / <alpha-value>)',
      ...families,
      // The triplet's signal (fills only) and the text that sits on it.
      signal: { DEFAULT: 'rgb(var(--signal-rgb) / <alpha-value>)', hover: 'var(--signal-hover)' },
      'on-signal': 'rgb(var(--on-signal-rgb) / <alpha-value>)',
      surface, content, line, status,
    },
    extend: {
      transitionProperty: {
        'colors-shadow': 'color, background-color, border-color, text-decoration-color, fill, stroke, box-shadow',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(0.85)' },
        },
        'anim-row-in': {
          from: { opacity: '0', transform: 'translateY(5px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'anim-fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        // Pulsing ring for running-state elements (brand 500)
        'anim-ring-pulse': {
          '0%':   { boxShadow: '0 0 0 0   rgb(var(--color-brand-500-rgb) / 0.55)' },
          '65%':  { boxShadow: '0 0 0 7px rgb(var(--color-brand-500-rgb) / 0)' },
          '100%': { boxShadow: '0 0 0 0   rgb(var(--color-brand-500-rgb) / 0)' },
        },
        'anim-spin': {
          from: { transform: 'rotate(0deg)' },
          to:   { transform: 'rotate(360deg)' },
        },
        'sso-scale-in': {
          from: { opacity: '0', transform: 'scale(0.5)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        'reveal-fade-up': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'reveal-blur-in': {
          from: { opacity: '0', transform: 'scale(0.96) translateY(12px)' },
          to:   { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'reveal-scale-in': {
          from: { opacity: '0', transform: 'scale(0.94) translateY(20px)' },
          to:   { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'reveal-slide-left': {
          from: { opacity: '0', transform: 'translateX(-32px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        'reveal-slide-right': {
          from: { opacity: '0', transform: 'translateX(32px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        'reveal-pop-in': {
          from: { opacity: '0', transform: 'scale(0.88)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        'reveal-fade-only': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        'gradient-drift': {
          '0%':   { transform: 'translate(0, 0) scale(1)' },
          '33%':  { transform: 'translate(15px, -20px) scale(1.05)' },
          '66%':  { transform: 'translate(-10px, 12px) scale(0.97)' },
          '100%': { transform: 'translate(0, 0) scale(1)' },
        },
      },
      animation: {
        breathe:       'breathe 2s ease-in-out infinite',
        'row-in':      'anim-row-in 340ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-up':     'anim-fade-up 380ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'ring-pulse':  'anim-ring-pulse 1.85s ease-out infinite',
        'spin-smooth': 'anim-spin 1s linear infinite',
        'sso-scale-in':'sso-scale-in 400ms cubic-bezier(0.175, 0.885, 0.32, 1.275) both',
        'reveal-fade-up':     'reveal-fade-up 380ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'reveal-blur-in':     'reveal-blur-in 350ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'reveal-scale-in':    'reveal-scale-in 350ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'reveal-slide-left':  'reveal-slide-left 380ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'reveal-slide-right': 'reveal-slide-right 380ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'reveal-pop-in':      'reveal-pop-in 300ms cubic-bezier(0.175, 0.885, 0.32, 1.275) both',
        'reveal-fade-only':   'reveal-fade-only 500ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'gradient-drift':     'gradient-drift 8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
