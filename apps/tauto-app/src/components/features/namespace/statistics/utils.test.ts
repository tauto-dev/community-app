import { describe, expect, it } from 'vitest';
import { formatDateLabel, formatPeriod } from './utils';

// Server and browser must print the same label (hydration): fixed locale and
// UTC, whatever the runtime's own locale or timezone.
describe('date labels', () => {
  it('formats in en-US, UTC', () => {
    expect(formatDateLabel('2026-10-31')).toBe('Oct 31');
    expect(formatPeriod('2026-10-01T00:00:00Z')).toBe('Oct 01');
  });

  it('passes through values that are not ISO dates', () => {
    expect(formatDateLabel('week 44')).toBe('week 44');
  });
});
