import { describe, expect, it } from 'vitest';

import { colors, themes } from '../src/tokens';

const channel = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

describe.each(Object.entries(themes))('%s triplet (WCAG AA)', (_, t) => {
  const { brand, neutral: { light, dark }, triplet, onSignal, signalHover } = t;

  it('brand text reads on light surfaces; the signal reads on dark ones', () => {
    // --text-brand: step 600 in light mode, the signal in dark mode.
    expect(contrast(brand[6], light.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(brand[6], light.surface2)).toBeGreaterThanOrEqual(4.5);
    for (const bg of [dark.page, dark.surface, dark.surface2]) {
      expect(contrast(triplet.signal, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('signal fills carry base-coloured labels, at rest and on hover', () => {
    expect(contrast(onSignal, triplet.signal)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(onSignal, signalHover)).toBeGreaterThanOrEqual(4.5);
  });

  it('brand ramp fills (500/600) keep readable white labels', () => {
    expect(contrast(colors.white, brand[6])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.white, brand[5])).toBeGreaterThanOrEqual(4.5);
  });

  it('focus ring and running mark stand out (3:1 for UI graphics)', () => {
    // --border-focus / --signal-mark: brand 500 light, the signal dark.
    expect(contrast(brand[5], light.surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(triplet.signal, dark.surface)).toBeGreaterThanOrEqual(3);
  });

  it('is an 11-step ramp from light to dark', () => {
    for (const scale of [brand, t.gray]) {
      const lums = scale.map(luminance);
      expect(lums).toHaveLength(11);
      expect(lums).toEqual([...lums].sort((x, y) => y - x));
    }
  });

  it.each(['textPrimary', 'textSecondary', 'textMuted'] as const)('%s reads on page and surfaces', (key) => {
    for (const scheme of [light, dark]) {
      for (const bg of [scheme.page, scheme.surface, scheme.surface2]) {
        expect(contrast(scheme[key], bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('form outlines reach 3:1 (WCAG 1.4.11)', () => {
    expect(contrast(light.borderInput, light.surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(dark.borderInput, dark.surface)).toBeGreaterThanOrEqual(3);
  });

  it('Mantine dimmed text reads on the body (gray-6 light, dark-2 dark)', () => {
    expect(contrast(t.mantine.gray[6]!, light.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.mantine.dark[2]!, t.mantine.dark[7]!)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('scales', () => {
  it.each(Object.entries(colors.scales))('%s is an 11-step scale from light to dark', (_, scale) => {
    const lums = scale.map(luminance);
    expect(lums).toHaveLength(11);
    expect(lums).toEqual([...lums].sort((a, b) => b - a));
  });
});

// color-mix(in srgb, a p%, b): per-channel mix of the gamma-encoded values.
function mix(a: string, pct: number, b: string): string {
  const ch = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) => Math.round((ch(a, i) * pct + ch(b, i) * (100 - pct)) / 100).toString(16).padStart(2, '0'))
    .join('')}`;
}

describe('status badges (WCAG AA)', () => {
  const keys = ['success', 'error', 'pending', 'cancelled', 'timeout'] as const;

  describe.each(Object.entries(themes))('on the %s triplet', (_, t) => {
    const { light, dark } = t.neutral;

    it.each(keys)('%s text reads on its tint in both schemes', (key) => {
      const base = colors.status[key];
      // Same tints as generateRootCss: 12% over white, 18% over dark surface-2.
      expect(contrast(colors.statusText.light[key], mix(base, 12, '#ffffff'))).toBeGreaterThanOrEqual(4.5);
      expect(contrast(colors.statusText.dark[key], mix(base, 18, dark.surface2))).toBeGreaterThanOrEqual(4.5);
    });

    it('running (the signal mark) text reads on its tint in both schemes', () => {
      // Light: brand 700 on brand 500 at 12%; dark: the signal on the signal at 18%.
      expect(contrast(t.brand[7], mix(t.brand[5], 12, '#ffffff'))).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.triplet.signal, mix(t.triplet.signal, 18, dark.surface2))).toBeGreaterThanOrEqual(4.5);
    });

    it('unknown text reads on the neutral chip', () => {
      expect(contrast(t.gray[7], light.surface2)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.gray[3], dark.surface2)).toBeGreaterThanOrEqual(4.5);
    });
  });
});
