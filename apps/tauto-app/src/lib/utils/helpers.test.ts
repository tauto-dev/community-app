// @vitest-environment node
import { describe, expect, it } from 'vitest';

import {
  extractLastTimestamp,
  firstParam,
  formatElapsed,
  parseUTCDate,
} from './helpers';

describe('parseUTCDate', () => {
  // The API returns bare ISO strings when the DB driver attaches no tzinfo.
  // new Date() reads those as local time, which shifts every rendered
  // timestamp by the viewer's UTC offset.
  it('treats a bare datetime as UTC, not local', () => {
    expect(parseUTCDate('2026-03-12T09:10:21').toISOString()).toBe('2026-03-12T09:10:21.000Z');
  });

  it('leaves an explicit Z alone', () => {
    expect(parseUTCDate('2026-03-12T09:10:21Z').toISOString()).toBe('2026-03-12T09:10:21.000Z');
  });

  it('honours an explicit numeric offset', () => {
    expect(parseUTCDate('2026-03-12T09:10:21+02:00').toISOString()).toBe(
      '2026-03-12T07:10:21.000Z',
    );
  });

  it('tolerates surrounding whitespace', () => {
    expect(parseUTCDate('  2026-03-12T09:10:21Z  ').toISOString()).toBe(
      '2026-03-12T09:10:21.000Z',
    );
  });
});

describe('extractLastTimestamp', () => {
  it('returns the last timestamp in the log, not the first', () => {
    const logs = [
      '2026-03-12T09:10:21Z TASK [start]',
      'no timestamp on this line',
      '2026-03-12T09:14:03Z PLAY RECAP',
    ].join('\n');
    expect(extractLastTimestamp(logs)?.toISOString()).toBe('2026-03-12T09:14:03.000Z');
  });

  it('parses fractional seconds and numeric offsets', () => {
    expect(extractLastTimestamp('2026-03-12T09:10:21.123456+02:00')?.toISOString()).toBe(
      '2026-03-12T07:10:21.123Z',
    );
  });

  it('returns null when the log holds no timestamp', () => {
    expect(extractLastTimestamp('PLAY RECAP ok=3 failed=0')).toBeNull();
    expect(extractLastTimestamp('')).toBeNull();
  });

  it('ignores a bare datetime with no timezone marker', () => {
    // The regex requires Z or an offset, so half-formed lines don't produce a
    // silently wrong (local-interpreted) run duration.
    expect(extractLastTimestamp('2026-03-12T09:10:21 TASK')).toBeNull();
  });
});

describe('firstParam', () => {
  it('collapses the array form Next.js can hand down', () => {
    expect(firstParam(['a', 'b'], 'fallback')).toBe('a');
  });

  it('passes a plain string through', () => {
    expect(firstParam('a', 'fallback')).toBe('a');
  });

  it('falls back when the key is absent', () => {
    expect(firstParam(undefined, 'fallback')).toBe('fallback');
  });

  it('falls back on an empty array', () => {
    expect(firstParam([], 'fallback')).toBe('fallback');
  });
});

describe('formatElapsed', () => {
  it.each([
    [0, '00:00:00'],
    [1_000, '00:00:01'],
    [61_000, '00:01:01'],
    [3_661_000, '01:01:01'],
    [359_999_000, '99:59:59'],
  ])('formats %ims as %s', (ms, expected) => {
    expect(formatElapsed(ms)).toBe(expected);
  });

  it('clamps negative input to zero rather than rendering a negative clock', () => {
    expect(formatElapsed(-5_000)).toBe('00:00:00');
  });
});
