import type { Neutral, Theme } from '../tokens';

/** Palette blocks of generateRootCss: what one triplet (colors.config.ts → themes) emits. */

const PALETTE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

// Hex → "R G B" triplet. Feeds Tailwind's `rgb(var(--…-rgb) / <alpha-value>)`
// color definitions so opacity modifiers (bg-brand-500/20) work on token colors.
export const rgbTriplet = (hex: string) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

// `--color-{name}-{step}` and its `-rgb` triplet for each step of a scale.
export const scaleVars = (name: string, scale: readonly string[]) => scale.flatMap((hex, i) => [
  `  --color-${name}-${PALETTE_STEPS[i]}: ${hex};`,
  `  --color-${name}-${PALETTE_STEPS[i]}-rgb: ${rgbTriplet(hex)};`,
]);

// Neutral role keys, emitted per scheme as --nl-* (light) / --nd-* (dark).
const NEUTRAL_KEYS = ['page', 'surface', 'surface2', 'border', 'borderStrong', 'borderInput', 'textPrimary', 'textSecondary', 'textMuted'] as const;
const kebab = (k: string) => k.replace(/[A-Z0-9]+/g, (m) => `-${m.toLowerCase()}`);
const neutralVars = (prefix: 'nl' | 'nd', n: Neutral) => NEUTRAL_KEYS.flatMap((k) => [
  `  --${prefix}-${kebab(k)}: ${n[k]};`,
  `  --${prefix}-${kebab(k)}-rgb: ${rgbTriplet(n[k])};`,
]);

/**
 * The raw palette a triplet drives (colors.config.ts → themes): brand and gray
 * ramps, both schemes' neutrals, Mantine's neutral tuples and the signal roles.
 * Emitted on :root for the default triplet and per `:root[data-accent]`; every
 * role variable below reads these, so swapping the attribute re-themes it all.
 */
export const paletteVars = (t: Theme) => [
  ...scaleVars('brand', t.brand),
  ...scaleVars('gray', t.gray),
  ...neutralVars('nl', t.neutral.light),
  ...neutralVars('nd', t.neutral.dark),
  ...t.mantine.gray.map((hex, i) => `  --n-gray-${i}: ${hex};`),
  ...t.mantine.dark.map((hex, i) => `  --n-dark-${i}: ${hex};`),
  `  --signal: ${t.triplet.signal};`,
  `  --signal-rgb: ${rgbTriplet(t.triplet.signal)};`,
  `  --signal-hover: ${t.signalHover};`,
  `  --on-signal: ${t.onSignal};`,
  `  --on-signal-rgb: ${rgbTriplet(t.onSignal)};`,
];

// Neutral role variable of a scheme, e.g. N.l.page → var(--nl-page).
export const neutralRefs = (prefix: 'nl' | 'nd') => Object.fromEntries(NEUTRAL_KEYS.map((k) => [k, `var(--${prefix}-${kebab(k)})`])) as Neutral;
export const rgbRef = (prefix: 'nl' | 'nd', k: keyof Neutral) => `var(--${prefix}-${kebab(k)}-rgb)`;

/** Landing page tokens (.lp), pinned to the default triplet. */
export const landingVars = (t: Theme) => {
  const mixT = (c: string, pct: number, to = 'transparent') => `color-mix(in srgb, ${c} ${pct}%, ${to})`;
  return [
    `  --lp-black: ${t.triplet.base};`,
    `  --lp-white: ${t.triplet.content};`,
    `  --lp-lime: ${t.triplet.signal};`,
    '  --lp-bg: var(--lp-black);',
    `  --lp-surface: ${mixT('var(--lp-white)', 3)};`,
    `  --lp-surface-2: ${mixT('var(--lp-white)', 6)};`,
    `  --lp-line: ${mixT('var(--lp-white)', 8)};`,
    `  --lp-line-strong: ${mixT('var(--lp-white)', 16)};`,
    '  --lp-text: var(--lp-white);',
    `  --lp-text-muted: ${mixT('var(--lp-white)', 64)};`,
    `  --lp-text-subtle: ${mixT('var(--lp-white)', 52)};`,
    `  --lp-scrim: ${mixT('var(--lp-black)', 72)};`,
    `  --lp-lime-hover: ${mixT('var(--lp-lime)', 88, 'var(--lp-white)')};`,
    `  --lp-lime-press: ${mixT('var(--lp-lime)', 86, 'var(--lp-black)')};`,
    `  --lp-lime-soft: ${mixT('var(--lp-lime)', 10)};`,
    `  --lp-lime-line: ${mixT('var(--lp-lime)', 28)};`,
    `  --lp-lime-glow: ${mixT('var(--lp-lime)', 45)};`,
    '  --lp-on-lime: var(--lp-black);',
    '  --lp-focus: 0 0 0 2px var(--lp-black), 0 0 0 4px var(--lp-lime);',
  ];
};

