import { expect, it } from 'vitest';
import { logoTone } from '../src/components/BrandImage';

const px = (...pixels: number[][]) => new Uint8ClampedArray(pixels.flat());
const CLEAR = [0, 0, 0, 0];

it('needs a plate only for a see-through dark or white logo', () => {
  expect(logoTone(px([0, 0, 0, 255], CLEAR))).toBe('dark');
  expect(logoTone(px([255, 255, 255, 255], CLEAR))).toBe('light');
  expect(logoTone(px([228, 87, 46, 255], CLEAR))).toBeUndefined(); // mid-tone
  expect(logoTone(px([0, 0, 0, 255], [0, 0, 0, 255]))).toBeUndefined(); // opaque
  expect(logoTone(px(CLEAR, CLEAR))).toBeUndefined(); // empty
});
