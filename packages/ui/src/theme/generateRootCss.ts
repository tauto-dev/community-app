import { DEFAULT_ACCENT, colors, scales, shadows, themes, type Scale } from '../tokens';
import { landingVars, neutralRefs, paletteVars, rgbRef, rgbTriplet, scaleVars } from './palette';
import { tokenVars } from './tokenVars';
import { vendorVars } from './vendorVars';

// Scale index → CSS variable step name
const PALETTE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
const STATUS_KEYS = ['success', 'error', 'running', 'pending', 'cancelled', 'timeout'] as const;

// Derive a light tint by mixing a hex color with white.
// `color-mix(in srgb, color P%, white)` is supported in all modern browsers (2023+).
const tint = (hex: string, pct: number) => `color-mix(in srgb, ${hex} ${pct}%, white)`;
const tintDark = (hex: string, pct: number, base: string) => `color-mix(in srgb, ${hex} ${pct}%, ${base})`;

// `--{name}-{key}: value;` for each entry of a flat colour map.
const vars = (name: string, map: Record<string, string>) =>
  Object.entries(map).map(([k, v]) => `  --${name}-${k}: ${v};`);

/** The CSS variables of colors.config.ts and the other tokens, both schemes. */
export function generateRootCss(): string {
  // Brand steps as variables: every brand-derived value follows the accent
  // (`:root[data-accent]` blocks below only redefine --color-brand-*).
  const b  = PALETTE_STEPS.map((step) => `var(--color-brand-${step})`) as unknown as Scale;
  const nl = neutralRefs('nl');
  const nd = neutralRefs('nd');
  const s  = colors.status;
  const t  = colors.terminal;
  const og = colors.onGradient;
  const ch = colors.chart;
  const g  = colors.gradient;
  const sh = shadows;

  const root = [
    // ── Scales: --color-{brand,gray,red,…}-{50..950} (+ -rgb triplets for
    // Tailwind opacity modifiers: bg-red-500/20). "secondary" = brand tints.
    ...paletteVars(themes[DEFAULT_ACCENT]),
    ...Object.entries(scales).filter(([name]) => name !== 'brand' && name !== 'gray').flatMap(([name, scale]) => scaleVars(name, scale)),
    ...PALETTE_STEPS.flatMap((step) => [
      `  --color-secondary-${step}: var(--color-brand-${step});`,
      `  --color-secondary-${step}-rgb: var(--color-brand-${step}-rgb);`,
    ]),
    `  --color-white-rgb: ${rgbTriplet(colors.white)};`,
    `  --color-black-rgb: ${rgbTriplet(colors.black)};`,
    `  --color-accent: ${b[1]};`,

    // ── Neutral (light-mode values mapped to legacy numeric names) ─────────
    `  --color-neutral-0:   ${nl.surface};`,
    `  --color-neutral-50:  ${nl.page};`,
    `  --color-neutral-100: ${nl.surface2};`,
    `  --color-neutral-200: ${nl.border};`,
    `  --color-neutral-300: ${nl.borderStrong};`,
    `  --color-neutral-400: ${nl.textMuted};`,
    `  --color-neutral-500: ${nl.textMuted};`,
    `  --color-neutral-600: ${nl.textSecondary};`,
    `  --color-neutral-700: ${nd.border};`,
    `  --color-neutral-800: ${nd.surface2};`,
    `  --color-neutral-900: ${nd.surface};`,
    `  --color-neutral-950: ${nd.page};`,

    // ── Status — base + auto-derived tints via color-mix() ────────────────
    // bg:     12% saturation → very light tint suitable for badge backgrounds
    // border: 28% saturation → light border complementary to the bg tint
    ...STATUS_KEYS.flatMap((k) => [
      `  --color-status-${k}: ${s[k]};`,
      `  --color-status-${k}-bg: ${tint(s[k], 12)};`,
      `  --color-status-${k}-border: ${tint(s[k], 28)};`,
    ]),
    `  --color-status-unknown:          ${nl.textMuted};`,
    `  --color-status-unknown-bg:       ${nl.surface2};`,
    `  --color-status-unknown-border:   ${nl.border};`,
    ...Object.entries(colors.statusText.light).map(([k, hex]) => `  --color-status-${k}-text: ${hex};`),

    // ── Semantic (light mode) ─────────────────────────────────────────────
    `  --bg-page:      ${nl.page};`,
    `  --bg-surface:   ${nl.surface};`,
    `  --bg-surface-2: ${nl.surface2};`,
    `  --bg-surface-3: ${nl.page};`,
    `  --bg-hover:     ${b[0]};`,

    `  --border-default: ${nl.border};`,
    `  --border-strong:  ${nl.borderStrong};`,
    `  --border-input:   ${nl.borderInput};`,
    `  --border-focus:   ${b[5]};`,

    // RGB triplets for semantic tokens — enable Tailwind opacity modifiers
    // (bg-surface/60, border-line/50). Overridden in the dark block below.
    `  --bg-page-rgb:        ${rgbRef('nl', 'page')};`,
    `  --bg-surface-rgb:     ${rgbRef('nl', 'surface')};`,
    `  --bg-surface-2-rgb:   ${rgbRef('nl', 'surface2')};`,
    `  --border-default-rgb: ${rgbRef('nl', 'border')};`,
    `  --border-strong-rgb:  ${rgbRef('nl', 'borderStrong')};`,
    `  --text-primary-rgb:   ${rgbRef('nl', 'textPrimary')};`,
    `  --text-secondary-rgb: ${rgbRef('nl', 'textSecondary')};`,
    `  --text-muted-rgb:     ${rgbRef('nl', 'textMuted')};`,

    `  --text-primary:     ${nl.textPrimary};`,
    `  --text-secondary:   ${nl.textSecondary};`,
    `  --text-muted:       ${nl.textMuted};`,
    `  --text-placeholder: ${nl.textMuted};`,
    `  --text-inverse:     ${nd.textPrimary};`,
    `  --text-brand:       ${b[6]};`,
    // The live/running mark: the signal is a fill-only colour on light
    // surfaces, so marks use brand 500 there (3:1) and the signal on dark.
    `  --signal-mark:      ${b[5]};`,

    // ── Component-surface tokens (light) ──────────────────────────────────
    // Table header band, selected-card fills, brand-tinted chips.
    `  --bg-table-header:      ${b[0]};`,
    `  --border-table-header:  ${b[1]};`,
    `  --bg-accent-subtle:     ${b[0]};`,
    `  --border-accent-subtle: ${b[2]};`,

    // Logo renders dark-on-light natively; inverted by the dark override.
    `  --logo-filter: none;`,

    // ── Gradients — computed from brand array, no separate config needed ───
    `  --gradient-button-primary:  linear-gradient(90deg, ${b[5]} 0%, ${b[6]} 100%);`,
    `  --gradient-button-hover:    linear-gradient(90deg, ${b[6]} 0%, ${b[7]} 100%);`,
    `  --gradient-form-primary:    linear-gradient(135deg, ${b[0]} 0%, ${b[1]} 100%);`,
    `  --gradient-form-secondary:  linear-gradient(135deg, ${b[1]} 0%, ${b[2]} 100%);`,
    // Teal and amber gradients keep fixed hues (colors.gradient)
    `  --gradient-form-teal:       linear-gradient(135deg, ${g.teal[0]} 0%, ${g.teal[1]} 100%);`,
    `  --gradient-form-amber:      linear-gradient(135deg, ${g.amber[0]} 0%, ${g.amber[1]} 100%);`,

    // ── Charts — aliased from status + brand; literal hex for SVG attrs ────
    // Status-mapped (mirror status base colors exactly)
    `  --chart-succeeded: ${s.success};`,
    `  --chart-failed:    ${s.error};`,
    `  --chart-running:   ${s.running};`,
    `  --chart-pending:   ${s.pending};`,
    `  --chart-cancelled: ${s.cancelled};`,
    `  --chart-timeout:   ${s.timeout};`,
    // Brand-derived dimensions
    `  --chart-total:     ${b[5]};`,  // overall aggregate — brand primary
    `  --chart-cloud:     ${b[6]};`,  // cloud-compute dimension — brand pressed shade
    `  --chart-external:  ${ch.external};`,  // external runner — off the brand hue
    `  --chart-playbook:  ${ch.playbook};`,
    // Ordered series, KPI signals and deltas (admin KPIs, dataviz)
    ...ch.series.light.map((hex, i) => `  --series-${i + 1}: ${hex};`),
    `  --status-good: ${ch.signal.good};`,
    `  --status-warning: ${ch.signal.warning};`,
    `  --status-warning-icon: ${ch.signal.warningIcon.light};`,
    `  --status-critical: ${ch.signal.critical};`,
    `  --status-neutral: ${ch.signal.neutral};`,
    ...vars('delta', ch.delta.light),
    // Code editor syntax
    ...vars('code', colors.code.light),

    // ── Third-party widgets (xyflow canvas) ───────────────────────────────
    ...Object.entries(vendorVars).map(([k, v]) => `  ${k}: ${v};`),

    // ── Terminal ──────────────────────────────────────────────────────────
    `  --terminal-bg:     ${t.bg};`,
    `  --terminal-border: ${t.border};`,
    `  --terminal-text:   ${t.text};`,
    `  --terminal-muted:  ${t.muted};`,

    // ── On-gradient text (always white — used on brand gradient backgrounds) ─
    `  --text-on-gradient:        ${og.DEFAULT};`,
    `  --text-on-gradient-strong: ${og.strong};`,
    `  --text-on-gradient-dim:    ${og.dim};`,
    `  --text-on-gradient-muted:  ${og.muted};`,

    // ── Shadows (light mode) ──────────────────────────────────────────────
    `  --shadow-xs: ${sh.light.xs};`,
    `  --shadow-sm: ${sh.light.sm};`,
    `  --shadow-md: ${sh.light.md};`,
    `  --shadow-lg: ${sh.light.lg};`,

    // ── Radius, spacing, motion, typography ──────────────────────────────
    ...tokenVars(),
  ];

  const dark = [
    // ── Semantic (dark mode) ─────────────────────────────────────────────
    `  --bg-page:      ${nd.page};`,
    `  --bg-surface:   ${nd.surface};`,
    `  --bg-surface-2: ${nd.surface2};`,
    `  --bg-surface-3: ${nd.surface2};`,
    `  --bg-hover:     ${nd.surface2};`,

    `  --border-default: ${nd.border};`,
    `  --border-strong:  ${nd.borderStrong};`,
    `  --border-input:   ${nd.borderInput};`,
    `  --border-focus:   var(--signal);`,

    `  --bg-page-rgb:        ${rgbRef('nd', 'page')};`,
    `  --bg-surface-rgb:     ${rgbRef('nd', 'surface')};`,
    `  --bg-surface-2-rgb:   ${rgbRef('nd', 'surface2')};`,
    `  --border-default-rgb: ${rgbRef('nd', 'border')};`,
    `  --border-strong-rgb:  ${rgbRef('nd', 'borderStrong')};`,
    `  --text-primary-rgb:   ${rgbRef('nd', 'textPrimary')};`,
    `  --text-secondary-rgb: ${rgbRef('nd', 'textSecondary')};`,
    `  --text-muted-rgb:     ${rgbRef('nd', 'textMuted')};`,

    `  --text-primary:     ${nd.textPrimary};`,
    `  --text-secondary:   ${nd.textSecondary};`,
    `  --text-muted:       ${nd.textMuted};`,
    `  --text-placeholder: ${nd.textMuted};`,
    `  --text-inverse:     ${nl.textPrimary};`,
    `  --text-brand:       var(--signal);`,
    `  --signal-mark:      var(--signal);`,

    // ── Component-surface tokens (dark) ───────────────────────────────────
    `  --bg-table-header:      ${tintDark('var(--signal)', 8, nd.surface2)};`,
    `  --border-table-header:  ${tintDark('var(--signal)', 22, nd.surface2)};`,
    `  --bg-accent-subtle:     ${tintDark('var(--signal)', 12, nd.surface)};`,
    `  --border-accent-subtle: ${tintDark('var(--signal)', 40, nd.surface)};`,

    // Dark navy logo mark → light; hue-rotate keeps any color accents on-hue.
    `  --logo-filter: invert(1) hue-rotate(180deg);`,

    // ── Status tints (dark mode) — mixed with dark surface for readability ─
    ...STATUS_KEYS.flatMap((k) => [
      `  --color-status-${k}-bg: ${tintDark(s[k], 18, nd.surface2)};`,
      `  --color-status-${k}-border: ${tintDark(s[k], 40, nd.surface2)};`,
    ]),
    `  --color-status-unknown-bg:       ${nd.surface2};`,
    `  --color-status-unknown-border:   ${nd.border};`,
    ...Object.entries(colors.statusText.dark).map(([k, hex]) => `  --color-status-${k}-text: ${hex};`),

    // ── Gradients (dark) ─────────────────────────────────────────────────
    `  --gradient-form-primary:   linear-gradient(135deg, ${nd.surface} 0%, ${nd.surface2} 100%);`,
    `  --gradient-form-secondary: linear-gradient(135deg, ${nd.surface2} 0%, ${nd.surface} 100%);`,
    `  --gradient-form-teal:      linear-gradient(135deg, ${tintDark(scales.teal[5], 10, nd.page)} 0%, ${tintDark(scales.cyan[5], 8, nd.page)} 100%);`,
    `  --gradient-form-amber:     linear-gradient(135deg, ${tintDark(scales.amber[5], 10, nd.page)} 0%, ${tintDark(scales.amber[6], 8, nd.page)} 100%);`,

    // ── Data viz and code (dark) ─────────────────────────────────────────
    ...ch.series.dark.map((hex, i) => `  --series-${i + 1}: ${hex};`),
    `  --chart-total: var(--signal);`,
    `  --status-warning-icon: ${ch.signal.warningIcon.dark};`,
    ...vars('delta', ch.delta.dark),
    ...vars('code', colors.code.dark),

    // ── Shadows (dark mode — higher opacity) ─────────────────────────────
    `  --shadow-xs: ${sh.dark.xs};`,
    `  --shadow-sm: ${sh.dark.sm};`,
    `  --shadow-md: ${sh.dark.md};`,
    `  --shadow-lg: ${sh.dark.lg};`,
  ];

  // One palette block per non-default triplet (colors.config.ts → triplets).
  const accentBlocks = Object.entries(themes)
    .filter(([name]) => name !== DEFAULT_ACCENT)
    .flatMap(([name, t]) => ['', `:root[data-accent="${name}"] {`, ...paletteVars(t), '}']);

  // Primary fills are the signal, with base-coloured labels (a light signal
  // fails under white text). Outranks Mantine's :root[data-mantine-color-scheme].
  // Mantine's light-scheme `-text` (c="violet", anchors) reads `-filled`:
  // point it back at the scheme-aware brand text (brand 600 light, signal dark).
  const filled = ['violet', 'blue', 'brand', 'secondary'].flatMap((c) => [
    `  --mantine-color-${c}-filled: var(--signal);`,
    `  --mantine-color-${c}-filled-hover: var(--signal-hover);`,
    `  --mantine-color-${c}-text: var(--text-brand);`,
  ]);
  const signalRules = [
    '', ':root:root, :root:root[data-mantine-color-scheme] {',
    '  --mantine-primary-color-filled: var(--signal);',
    '  --mantine-primary-color-filled-hover: var(--signal-hover);',
    '  --mantine-primary-color-contrast: var(--on-signal);',
    '  --mantine-color-anchor: var(--text-brand);',
    ...filled, '}',
    // Landing tokens: static (default triplet), global so portals (Drawer, Popover) read them.
    '', ':root {', ...landingVars(themes[DEFAULT_ACCENT]), '}',
  ];

  // Mantine draws focus rings in the fill colour (step 600), which falls
  // under 3:1 on dark surfaces; --border-focus is the scheme-aware focus
  // colour (500 light, 400 dark), contrast-tested for both. `:root` outranks
  // Mantine's own rule whatever the stylesheet order.
  const focusRules = [
    '',
    ':root .mantine-focus-auto:focus-visible, :root .mantine-focus-always:focus {',
    '  outline-color: var(--border-focus);',
    '}',
  ];

  return [
    ':root {', ...root, '}',
    '',
    '[data-mantine-color-scheme="dark"] {', ...dark, '}',
    ...accentBlocks,
    ...signalRules,
    ...focusRules,
  ].join('\n');
}

export default generateRootCss;

