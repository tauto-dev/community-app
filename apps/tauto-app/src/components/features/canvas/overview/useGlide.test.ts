import { describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { Node } from '@xyflow/react';
import { useGlide } from './useGlide';

const at = (x: number): Node => ({ id: 'a', position: { x, y: 0 }, data: {} });

describe('useGlide', () => {
  it('jumps straight to the new positions with reduced motion', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce') }) as MediaQueryList);
    const setNodes = vi.fn();
    const { result } = renderHook(() => useGlide(setNodes));
    result.current([at(0)], [at(300)]);
    expect(setNodes).toHaveBeenCalledOnce();
    expect(setNodes).toHaveBeenCalledWith([at(300)]);
    vi.unstubAllGlobals();
  });

  it('glides frame by frame otherwise, ending exactly on the target', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }) as MediaQueryList);
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb));
    const setNodes = vi.fn();
    const { result } = renderHook(() => useGlide(setNodes));
    const began = performance.now();
    result.current([at(0)], [at(300)]);
    frames.shift()!(began + 100);
    const midway = setNodes.mock.calls.at(-1)![0][0].position.x;
    expect(midway).toBeGreaterThan(0);
    expect(midway).toBeLessThan(300);
    frames.shift()!(began + 1000);
    expect(setNodes.mock.calls.at(-1)![0]).toEqual([at(300)]);
    vi.unstubAllGlobals();
  });
});
