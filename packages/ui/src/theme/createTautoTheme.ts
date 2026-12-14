import {
  createTheme,
  defaultVariantColorsResolver,
  type VariantColorsResolver,
  type CSSVariablesResolver,
  type MantineColorsTuple,
  v8CssVariablesResolver,
  virtualColor,
} from '@mantine/core';

import { colors, mantineConfig, shadows, typography, type Scale } from '../tokens';
import { componentOverrides } from './components';

// Mantine shades 0–9 are the scale's 50–900 steps.
const tuple = (scale: Scale | readonly string[]) => scale.slice(0, 10) as unknown as MantineColorsTuple;

const { scales } = colors;

// Brand shades as CSS variables, so the user's accent (`data-accent` on
// <html>, see generateRootCss) re-themes Mantine without a re-render; Mantine
// derives tints from var() colours with color-mix().
const brandVars = tuple([50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => `var(--color-brand-${step})`));

// Neutrals as CSS variables too (generateRootCss → palette), per triplet.
const neutralTuple = (p: 'nl' | 'nd', keys: string[]) => tuple(keys.map((k) => `var(--${p}-${k})`));
const TAIL = ['surface-2', 'border', 'border-strong', 'text-muted', 'text-secondary', 'text-secondary', 'text-primary', 'text-primary'];
const surfaceLight = neutralTuple('nl', ['surface', 'page', ...TAIL]);
const surfaceDark = neutralTuple('nd', ['page', 'surface', ...TAIL]);
const shades = (name: string) => tuple(Array.from({ length: 10 }, (_, i) => `var(--n-${name}-${i})`));

/**
 * Every Mantine colour name, from colors.config.ts: `color="red"`,
 * `var(--mantine-color-teal-6)`, chart series `'teal.6'`… all follow the config.
 * "violet" is the legacy primary alias (the brand); the violet hue is "grape".
 */
const mantineColors = {
  dark:   shades('dark'),
  gray:   shades('gray'),
  red:    tuple(scales.red),
  pink:   tuple(scales.pink),
  grape:  tuple(scales.violet),
  violet: brandVars,
  indigo: tuple(scales.indigo),
  blue:   brandVars,
  cyan:   tuple(scales.cyan),
  teal:   tuple(scales.teal),
  green:  tuple(scales.green),
  lime:   tuple(scales.lime),
  yellow: tuple(scales.amber),
  amber:  tuple(scales.amber),
  orange: tuple(scales.orange),
  brand:  brandVars,
  secondary: brandVars,
  'surface-light': surfaceLight,
  'surface-dark':  surfaceDark,
  surface: virtualColor({ name: 'surface', dark: 'surface-dark', light: 'surface-light' }),
};

const PRIMARY = new Set(['violet', 'blue', 'brand', 'secondary']);
/** Filled primary components (Button, Badge, ActionIcon…) are the signal: base-coloured labels. */
const variantColorResolver: VariantColorsResolver = (input) => {
  const result = defaultVariantColorsResolver(input);
  const color = input.color ?? input.theme.primaryColor;
  return input.variant === 'filled' && PRIMARY.has(color) ? { ...result, color: 'var(--on-signal)' } : result;
};

/**
 * Mantine's v8 variables, with the dark-scheme error text on a light step
 * (Mantine's default, red-8, is a dark step on these scales).
 */
export const tautoCssVariablesResolver: CSSVariablesResolver = (theme) => {
  const v = v8CssVariablesResolver(theme);
  return { ...v, dark: { ...v.dark, '--mantine-color-error': 'var(--mantine-color-red-4)' } };
};

/**
 * The Tauto Mantine theme, shared by both apps.
 *
 * Not a client module: each app calls this from its own 'use client' theme.ts.
 */
export function createTautoTheme() {
  return createTheme({
    primaryColor: mantineConfig.primaryColor,
    primaryShade: mantineConfig.primaryShade,
    defaultRadius: mantineConfig.defaultRadius,
    white: colors.white,
    black: colors.black,
    colors: mantineColors,
    variantColorResolver,

    // Font families use CSS var with Next.js loaded font as primary, config stack as fallback
    fontFamily: `var(--font-geist-sans, var(--font-body))`,
    fontFamilyMonospace: `var(--font-geist-mono, var(--font-mono))`,

    headings: {
      fontFamily: `var(--font-display-loaded, var(--font-display))`,
      fontWeight: typography.heading.weight,
      sizes: typography.heading.sizes,
    },

    radius: {
      xs:  `var(--radius-sm)`,
      sm:  `var(--radius-sm)`,
      md:  `var(--radius-md)`,
      lg:  `var(--radius-lg)`,
      xl:  `var(--radius-xl)`,
    },

    shadows: {
      xs: shadows.light.xs,
      sm: shadows.light.sm,
      md: shadows.light.md,
      lg: shadows.light.lg,
      xl: shadows.light.lg,
    },

    other: {
      fontDisplay: `var(--font-display)`,
      fontBody:    `var(--font-body)`,
      fontMono:    `var(--font-mono)`,
    },

    components: componentOverrides,
  });
}
