// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { formatDuration } from './duration';
import { formatDuration as formatDurationHelpers } from './helpers';

describe('formatDuration', () => {
  it.each([
    [45, '45s'],
    [59, '59s'],
    [60, '1m'],
    [150, '2m 30s'],
    [3600, '1h'],
    [5400, '1h 30m'],
    [86_400, '1d 0h'],
    [187_200, '2d 4h'],
  ])('formats %is as %s', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });

  it('renders an em dash for null, undefined and zero', () => {
    expect(formatDuration(null)).toBe('—');
    expect(formatDuration(undefined)).toBe('—');
    expect(formatDuration(0)).toBe('—');
  });

  it('rounds sub-second values up to whole seconds', () => {
    expect(formatDuration(0.4)).toBe('0s');
    expect(formatDuration(1.6)).toBe('2s');
  });
});

describe('formatDuration: the two implementations differ', () => {
  // There are two exported functions named formatDuration — this one and the
  // one in helpers.ts — and they disagree on the empty case. This test pins
  // the current behaviour so a future consolidation is a deliberate,
  // visible change rather than a silent UI regression.
  it('disagrees on zero: duration.ts renders "—", helpers.ts renders "0s"', () => {
    expect(formatDuration(0)).toBe('—');
    expect(formatDurationHelpers(0)).toBe('0s');
  });

  it('agrees on ordinary positive durations', () => {
    for (const seconds of [45, 150, 5400, 187_200]) {
      expect(formatDuration(seconds)).toBe(formatDurationHelpers(seconds));
    }
  });
});
