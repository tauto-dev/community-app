'use client';

import { useEffect, useState } from 'react';

/** How far down the column counts as "you are reading this step". */
const READING_LINE = 0.35;

/**
 * Reports which step is currently in view inside the guide's scroll column.
 *
 * Scroll position *is* the progress here — the guide is one continuous column
 * rather than a wizard, so there is nothing to "complete".
 *
 * Takes the element rather than a ref so the effect re-runs when the lazily
 * loaded drawer finally attaches its viewport; a ref object never changes
 * identity, so the effect would run once against a null node and never again.
 */
export function useStepProgress(
  viewport: HTMLElement | null,
  stepCount: number,
  enabled: boolean,
): number {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!viewport || !enabled || stepCount === 0) return undefined;

    let frame = 0;

    const measure = () => {
      frame = 0;
      // No layout yet (hidden, or a test environment): every offsetTop would
      // read 0 and the last step would win. Leave the position alone.
      if (!viewport.clientHeight) return;

      const line = viewport.scrollTop + viewport.clientHeight * READING_LINE;

      // The last step whose top has passed the reading line.
      let next = 0;
      viewport.querySelectorAll<HTMLElement>('[data-step-index]').forEach((step) => {
        if (step.offsetTop <= line) {
          const index = Number(step.getAttribute('data-step-index'));
          if (!Number.isNaN(index)) next = index;
        }
      });
      setActiveIndex(next);
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    viewport.addEventListener('scroll', onScroll, { passive: true });
    measure();

    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener('scroll', onScroll);
    };
  }, [viewport, enabled, stepCount]);

  return activeIndex;
}
