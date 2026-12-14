'use client';

import { useCallback, useState } from 'react';

type Tone = 'dark' | 'light';

/**
 * The tone of a see-through logo, from its mean brightness; undefined for an
 * opaque or mid-tone one, which reads on any background.
 */
export function logoTone(rgba: Uint8ClampedArray): Tone | undefined {
  let alpha = 0;
  let light = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    const a = rgba[i + 3]! / 255;
    alpha += a;
    light += (a * (0.2126 * rgba[i]! + 0.7152 * rgba[i + 1]! + 0.0722 * rgba[i + 2]!)) / 255;
  }
  if (!alpha || alpha > 0.95 * (rgba.length / 4)) return undefined;
  const mean = light / alpha;
  return mean < 0.3 ? 'dark' : mean > 0.8 ? 'light' : undefined;
}

function readTone(img: HTMLImageElement): Tone | undefined {
  try {
    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    ctx.drawImage(img, 0, 0, size, size);
    return logoTone(ctx.getImageData(0, 0, size, size).data);
  } catch {
    return undefined; // cross-origin image: pixels are not readable
  }
}

// A plate behind the logo only where the theme would swallow it.
const PLATE: Record<Tone, string> = {
  dark: 'dark:rounded-md dark:bg-white dark:p-1',
  light: 'rounded-md bg-neutral-900 p-1 dark:bg-transparent dark:p-0',
};

/** A customer's uploaded logo, readable in both themes. */
export function BrandImage({ src, alt, height, className = '' }: { src: string; alt: string; height: number; className?: string }) {
  const [tone, setTone] = useState<Tone>();
  // The image can finish loading before hydration, when onLoad is not attached yet.
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth) setTone(readTone(img));
  }, []);

  return (
    // eslint-disable-next-line @next/next/no-img-element -- user-uploaded, unknown ratio, served by the app
    <img
      ref={ref}
      src={src}
      alt={alt}
      onLoad={(e) => setTone(readTone(e.currentTarget))}
      className={`${tone ? PLATE[tone] : ''} ${className}`}
      style={{ height, maxWidth: height * 4, objectFit: 'contain' }}
    />
  );
}
