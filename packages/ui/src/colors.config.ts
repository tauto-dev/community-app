/**
 * Tauto colour config: every colour of the app (apps/tauto-app) comes from this file.
 * Edit a value here and the app follows; nothing else holds a colour literal (scripts/check-colors.mjs).
 *
 * Propagation:
 *   colors.config.ts → theme/generateRootCss.ts  → <style id="tauto-colors"> → CSS vars
 *                                                   (--color-{scale}-{50..950}, --bg-*, --text-*…)
 *   colors.config.ts → theme/createTautoTheme.ts → every Mantine colour name
 *                                                   (color="red", var(--mantine-color-teal-6)…)
 *   tailwind-preset.cjs                           → every Tailwind colour family, as CSS vars
 *
 * Palette: a base / content / signal triplet (default Midnight · White · Lime),
 * plus semantic status hues. Scales are 11 steps, 50 → 950
 * (Tailwind steps); Mantine reads steps 50 → 900 as its shades 0 → 9 and
 * fills with shade 6 (the 600 step) in both schemes.
 */

/** An 11-step scale, lightest (50) to darkest (950). */
export type Scale = readonly [string, string, string, string, string, string, string, string, string, string, string];

// ─── Colour maths ────────────────────────────────────────────────────────────
// Ramps and neutrals are derived from the triplets below, so a theme is one
// line. Mixing is per-channel in sRGB, the same as CSS color-mix(in srgb).
const rgbOf = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hexOf = (rgb: number[]) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
/** `a` mixed with `b`, `t` being the share of `a` (color-mix(in srgb, a t, b)). */
export const mixHex = (a: string, b: string, t: number) => {
  const B = rgbOf(b);
  return hexOf(rgbOf(a).map((v, i) => v * t + B[i]! * (1 - t)));
};
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
/** WCAG relative luminance. */
export const luminance = (hex: string) => {
  const [r, g, b] = rgbOf(hex).map((c) => linear(c / 255));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
/** The mix of `from` toward `to` closest to luminance `target` (clamped to `to`). */
const atLuminance = (from: string, to: string, target: number) => {
  const rising = luminance(to) > luminance(from);
  let lo = 0, hi = 1; // share of `to`
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    const l = luminance(mixHex(to, from, mid));
    if (rising ? l < target : l > target) lo = mid; else hi = mid;
  }
  return mixHex(to, from, (lo + hi) / 2);
};

// ─── Triplets ────────────────────────────────────────────────────────────────
// Every theme is three colours: base (≈60%: page, and text in light mode),
// content (≈30%: text in dark mode, light surfaces) and signal (≤10%: primary
// actions, active and live states, focus). The user picks one on their account
// page (Appearance); generateRootCss emits one `:root[data-accent="…"]` block
// per non-default triplet. The light/dark toggle swaps base and content; the
// signal never changes. Gated by test/contrast.test.ts.
export type Triplet = { readonly base: string; readonly content: string; readonly signal: string };
export const triplets = {
  lime:        { base: '#0b0b0c', content: '#ffffff', signal: '#c6f432' },
  glacier:     { base: '#0b0b0c', content: '#ffffff', signal: '#67e8f9' },
  ultraviolet: { base: '#0b0b0c', content: '#ffffff', signal: '#b9a6ff' },
  rose:        { base: '#0b0b0c', content: '#ffffff', signal: '#ff8fcb' },
  ocean:       { base: '#0a1020', content: '#f5f7ff', signal: '#6ea8ff' },
} as const satisfies Record<string, Triplet>;

export type Accent = keyof typeof triplets;
export const DEFAULT_ACCENT: Accent = 'lime';
export const ACCENT_LABELS: Record<Accent, string> = {
  lime: 'Lime', glacier: 'Glacier', ultraviolet: 'Ultraviolet', rose: 'Rose', ocean: 'Ocean',
};
export const ACCENT_NAMES = Object.keys(triplets) as Accent[];

// Brand ramp. The signal itself is a separate role (--signal); the ramp keeps
// the classic step contract for everything brand-derived: 500/600 carry white
// text, 600 is brand text on light surfaces, 400 reads on dark. Tints 50–300
// are fixed signal shares over content (a luminance target would push a light,
// saturated signal like lime to neon); 400–950 are luminance targets.
const BRAND_TINTS = [0.1, 0.2, 0.36, 0.56];
const BRAND_L = [0.36, 0.16, 0.11, 0.075, 0.05, 0.03, 0.016];
// Neutral ramp luminances (zinc's), mixed from content to base.
const GRAY_L = [0.955, 0.905, 0.776, 0.66, 0.36, 0.16, 0.085, 0.05, 0.02, 0.0095, 0.0027];

export type Neutral = {
  page: string; surface: string; surface2: string; border: string; borderStrong: string;
  borderInput: string; textPrimary: string; textSecondary: string; textMuted: string;
};

/** Everything a triplet drives: ramps, neutral roles, Mantine neutrals, signal roles. */
function deriveTheme({ base, content, signal }: Triplet) {
  const g = (l: number) => atLuminance(content, base, l);
  const brand = [
    ...BRAND_TINTS.map((t) => mixHex(signal, content, t)),
    ...BRAND_L.map((l) => atLuminance(signal, l > luminance(signal) ? content : base, l)),
  ] as unknown as Scale;
  const gray = GRAY_L.map(g) as unknown as Scale;
  const light: Neutral = {
    page: gray[0], surface: content, surface2: gray[1], border: gray[2], borderStrong: gray[3],
    borderInput: g(0.25),  // form outlines: 3:1 on the surfaces (WCAG 1.4.11)
    textPrimary: base, textSecondary: gray[6],
    textMuted: g(0.145),   // 4.5:1 on surface-2
  };
  const dark: Neutral = {
    page: base, surface: gray[9], surface2: g(0.0165), border: gray[8], borderStrong: gray[7],
    borderInput: gray[5], textPrimary: content, textSecondary: gray[4],
    textMuted: g(0.27),    // 4.5:1 on surface-2
  };
  // Mantine's own neutral shade roles (gray: light scheme, dark: dark scheme).
  // Light: 4 = input border, 6 = dimmed text. Dark: 0 = text, 2 = dimmed,
  // 4 = input border, 6 = input, 7 = body (cards, modals), 9 = page.
  const mantine = {
    gray: [gray[0], gray[1], g(0.84), gray[2], gray[3], gray[4], gray[5], gray[6], gray[7], gray[8]],
    dark: [gray[1], gray[3], gray[4], gray[5], gray[7], g(0.027), g(0.0165), gray[9], g(0.0055), gray[10]],
  };
  return {
    triplet: { base, content, signal },
    brand, gray, neutral: { light, dark }, mantine,
    signalHover: mixHex(signal, content, 0.88),
    onSignal: base, // text and icons on a signal fill
  };
}

export type Theme = ReturnType<typeof deriveTheme>;
export const themes = Object.fromEntries(
  ACCENT_NAMES.map((name) => [name, deriveTheme(triplets[name])]),
) as Record<Accent, Theme>;
const theme = themes[DEFAULT_ACCENT];

// ─── Scales ──────────────────────────────────────────────────────────────────
// Brand and gray are the default triplet's ramps (accent blocks redefine them).
// Mantine "blue", "violet" (legacy alias) and "secondary" all resolve to brand,
// as do Tailwind `blue-*`/`violet-*`/`brand-*`.
const brand: Scale = theme.brand;
const gray: Scale = theme.gray;

// Status and data-category hues (the semantic exception to the triplet).
export const scales = {
  brand,
  gray,
  red:    ['#fef2f2', '#fee2e2', '#fecaca', '#fca5a5', '#f87171', '#ef4444', '#dc2626', '#b91c1c', '#991b1b', '#7f1d1d', '#450a0a'],
  orange: ['#fff7ed', '#ffedd5', '#fed7aa', '#fdba74', '#fb923c', '#f97316', '#ea580c', '#c2410c', '#9a3412', '#7c2d12', '#431407'],
  amber:  ['#fffbeb', '#fef3c7', '#fde68a', '#fcd34d', '#fbbf24', '#f59e0b', '#d97706', '#b45309', '#92400e', '#78350f', '#451a03'],
  lime:   ['#f7fee7', '#ecfccb', '#d9f99d', '#bef264', '#a3e635', '#84cc16', '#65a30d', '#4d7c0f', '#3f6212', '#365314', '#1a2e05'],
  green:  ['#ecfdf5', '#d1fae5', '#a7f3d0', '#6ee7b7', '#34d399', '#10b981', '#059669', '#047857', '#065f46', '#064e3b', '#022c22'],
  teal:   ['#f0fdfa', '#ccfbf1', '#99f6e4', '#5eead4', '#2dd4bf', '#14b8a6', '#0d9488', '#0f766e', '#115e59', '#134e4a', '#042f2e'],
  cyan:   ['#ecfeff', '#cffafe', '#a5f3fc', '#67e8f9', '#22d3ee', '#06b6d4', '#0891b2', '#0e7490', '#155e75', '#164e63', '#083344'],
  indigo: ['#eef2ff', '#e0e7ff', '#c7d2fe', '#a5b4fc', '#818cf8', '#6366f1', '#4f46e5', '#4338ca', '#3730a3', '#312e81', '#1e1b4b'],
  violet: ['#f5f3ff', '#ede9fe', '#ddd6fe', '#c4b5fd', '#a78bfa', '#8b5cf6', '#7c3aed', '#6d28d9', '#5b21b6', '#4c1d95', '#2e1065'],
  pink:   ['#fdf2f8', '#fce7f3', '#fbcfe8', '#f9a8d4', '#f472b6', '#ec4899', '#db2777', '#be185d', '#9d174d', '#831843', '#500724'],
} as const satisfies Record<string, Scale>;

export type ScaleName = keyof typeof scales;

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
/**
 * A brand step as a CSS variable, for JS consumers (charts, SVG, inline
 * styles): follows the user's accent, where `colors.brand[i]` (hex) would not.
 * SVG fill/stroke/stop-color resolve var() in every modern browser.
 */
export const brandVar = (step: (typeof STEPS)[number]) => `var(--color-brand-${step})`;

const mantineNeutrals = theme.mantine;

// ─── Roles ───────────────────────────────────────────────────────────────────
export const colors = {
  brand,
  scales,
  mantine: mantineNeutrals,
  white: '#ffffff',
  black: theme.triplet.base,

  // Page, surfaces, borders, text (default triplet; per-triplet in themes).
  neutral: theme.neutral,

  // One base per run state (dots, rings, charts); -bg/-border tints are mixed
  // in generateRootCss. Running is the live state, so it is the signal
  // (CSS variables: they follow the user's triplet and scheme).
  status: {
    success:   scales.green[5],
    error:     scales.red[5],
    running:   'var(--signal-mark)', // signal on dark, brand 500 on light (3:1 mark)
    pending:   scales.amber[5],
    cancelled: scales.orange[5],
    timeout:   '#dc4a1a',
  },
  // Text on the status -bg tints: AA 4.5:1 in each scheme (test/contrast.test.ts).
  statusText: {
    light: { success: scales.green[8], error: scales.red[8], running: brandVar(700), pending: scales.amber[8], cancelled: scales.orange[8], timeout: '#8f2d0f', unknown: 'var(--color-gray-700)' },
    dark:  { success: scales.green[3], error: scales.red[3], running: 'var(--signal)', pending: scales.amber[3], cancelled: scales.orange[3], timeout: '#fca98a', unknown: 'var(--color-gray-300)' },
  },

  // Data visualisation. SVG attributes cannot read CSS variables, so charts
  // import these values directly; the rest are also emitted as CSS vars.
  chart: {
    external: scales.cyan[5],  // external (customer-managed) runner time, off the brand hue
    playbook: scales.amber[5], // playbook-only (billed) time
    // Categorical series (Sankey, breakdowns): distinct hues, all mid-tone.
    categorical: [brandVar(500), scales.teal[5], scales.orange[5], scales.violet[5], scales.green[6], scales.indigo[5], scales.lime[6], scales.pink[5]],
    // Ordered series and KPI signals: --series-*, --status-good…, --delta-*.
    series: { light: [brandVar(500), scales.orange[6], scales.teal[7]], dark: [brandVar(400), scales.orange[5], scales.teal[5]] },
    signal: {
      good: scales.green[6], warning: scales.amber[4], critical: scales.red[6], neutral: gray[5],
      warningIcon: { light: scales.amber[7], dark: scales.amber[4] }, // 3:1 for stand-alone icons
    },
    delta: { light: { good: scales.green[7], bad: scales.red[7] }, dark: { good: scales.green[4], bad: scales.red[4] } },
  },

  // Code editor syntax (--code-*).
  code: {
    light: {
      keyword: brandVar(600), name: gray[8], property: scales.cyan[7], function: scales.pink[6],
      constant: scales.amber[7], punctuation: gray[6], type: scales.green[7], number: scales.orange[6],
      comment: gray[4], heading: gray[9], bool: scales.red[6], string: scales.teal[7], invalid: scales.red[6],
    },
    dark: {
      keyword: scales.violet[3], name: scales.red[3], property: brandVar(300), function: brandVar(300),
      constant: scales.orange[3], punctuation: gray[4], type: scales.amber[3], number: scales.orange[3],
      comment: gray[5], heading: scales.red[3], bool: scales.red[3], string: scales.green[3], invalid: '#ffffff',
    },
  },

  // Log viewer / code block surface: dark in both schemes.
  terminal: { bg: gray[10], border: gray[8], text: gray[2], muted: gray[4] },

  // Fixed-hue form gradients (--gradient-form-teal/-amber), light-scheme stops.
  gradient: {
    teal:  [scales.teal[0], scales.cyan[0]],
    amber: [scales.amber[0], scales.amber[1]],
  },

  // Text on brand-gradient backgrounds.
  onGradient: {
    DEFAULT: '#ffffff',
    strong:  'rgba(255, 255, 255, 0.95)',
    dim:     'rgba(255, 255, 255, 0.80)',
    muted:   'rgba(255, 255, 255, 0.70)',
  },

  // Third-party marks whose colours their brand guidelines fix.
  thirdParty: {
    google: { blue: '#4285f4', green: '#34a853', yellow: '#fbbc05', red: '#ea4335' },
    github: { bg: '#24292f', hover: '#2f363d', text: '#ffffff' },
    microsoft: { red: '#f25022', green: '#7fba00', blue: '#00a4ef', yellow: '#ffb900' },
  },
} as const;

export type Colors = typeof colors;

// ─── Shadows ─────────────────────────────────────────────────────────────────
// Elevation shadows for light and dark mode. Emitted as --shadow-* CSS vars.
// Dark mode values use higher opacity to compensate for the dark background.
export const shadows = {
  light: {
    xs: '0 1px 2px rgb(0 0 0 / 0.04)',
    sm: '0 1px 3px rgb(0 0 0 / 0.07), 0 1px 2px rgb(0 0 0 / 0.04)',
    md: '0 4px 6px rgb(0 0 0 / 0.06), 0 2px 4px rgb(0 0 0 / 0.04)',
    lg: '0 10px 15px rgb(0 0 0 / 0.06), 0 4px 6px rgb(0 0 0 / 0.04)',
  },
  dark: {
    xs: '0 1px 2px rgb(0 0 0 / 0.25)',
    sm: '0 1px 3px rgb(0 0 0 / 0.30), 0 1px 2px rgb(0 0 0 / 0.20)',
    md: '0 4px 6px rgb(0 0 0 / 0.28), 0 2px 4px rgb(0 0 0 / 0.20)',
    lg: '0 10px 15px rgb(0 0 0 / 0.28), 0 4px 6px rgb(0 0 0 / 0.20)',
  },
} as const;
