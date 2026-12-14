import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useListKeys } from './useListKeys';

describe('useListKeys', () => {
  it('keeps the keys of the rows after a removed one', () => {
    const { result, rerender } = renderHook(({ n }) => useListKeys(n), { initialProps: { n: 3 } });
    const [, second, third] = result.current.keys;
    act(() => result.current.remove(0));
    rerender({ n: 2 });
    expect(result.current.keys).toEqual([second, third]);
  });

  it('gives an added row a new unique key', () => {
    const { result, rerender } = renderHook(({ n }) => useListKeys(n), { initialProps: { n: 1 } });
    act(() => result.current.add());
    rerender({ n: 2 });
    expect(new Set(result.current.keys).size).toBe(2);
  });

  it('falls back to positional keys when the list grows on its own', () => {
    const { result, rerender } = renderHook(({ n }) => useListKeys(n), { initialProps: { n: 0 } });
    rerender({ n: 2 });
    expect(result.current.keys).toEqual(['pos-0', 'pos-1']);
  });
});
