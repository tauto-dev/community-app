import { describe, expect, it } from 'vitest';
import { isCommunity } from './edition';

describe('isCommunity', () => {
  it.each([
    ['community', true],
    ['cloud', false],
    ['', false],
    ['Community', false],
  ])('%s -> %s', (edition, expected) => {
    expect(isCommunity({ edition } as never)).toBe(expected);
  });
});
