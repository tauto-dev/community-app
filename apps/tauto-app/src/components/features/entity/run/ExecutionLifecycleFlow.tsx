'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { Badge, Group, Text, Timeline } from '@mantine/core';
import { LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion';
import { HiOutlineFlag, HiOutlinePlay, HiOutlineUser } from 'react-icons/hi';
import { HiOutlineQueueList } from 'react-icons/hi2';
import type { LifecycleFlowItem } from '@/types';

export type { LifecycleFlowItem };

const STEP_ICONS: Record<string, React.ReactNode> = {
  requested: <HiOutlineUser size={13} />,
  scheduled: <HiOutlineQueueList size={13} />,
  started: <HiOutlinePlay size={13} />,
  finished: <HiOutlineFlag size={13} />,
};

/** Seconds for the glow to traverse one rail segment. */
const SEGMENT_DURATION = 1.2;

interface RailSegment {
  top: number;
  height: number;
  color: string;
}

interface ExecutionLifecycleFlowProps {
  items: (LifecycleFlowItem & { icon?: React.ReactNode })[];
  actualIndex: number;
  isLive: boolean;
}

/**
 * Vertical lifecycle timeline with a descending glow on the rail. The glow
 * travels dot-to-dot as one continuous wave, tinted per segment with the
 * color of the dot it leaves, and stops at the last reached step — nothing
 * moves (or is overlaid) past the finished/current dot.
 */
export function ExecutionLifecycleFlow({ items, actualIndex, isLive }: ExecutionLifecycleFlowProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const [segments, setSegments] = useState<RailSegment[]>([]);

  /* Bullet positions depend on each step's content height, so the reached
   * rail segments are measured from the DOM (and re-measured on resize). */
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || reduceMotion) return;
    const measure = () => {
      const bullets = Array.from(el.querySelectorAll<HTMLElement>('.mantine-Timeline-itemBullet'));
      const box = el.getBoundingClientRect();
      const centers = bullets.map((b) => {
        const r = b.getBoundingClientRect();
        return r.top - box.top + r.height / 2;
      });
      const segs: RailSegment[] = [];
      for (let i = 0; i < Math.min(actualIndex, centers.length - 1); i++) {
        const top = centers[i];
        const next = centers[i + 1];
        if (top === undefined || next === undefined) continue;
        segs.push({
          top,
          height: next - top,
          color: items[i]?.color ?? 'violet',
        });
      }
      setSegments(segs);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
    // items rebuilt each render — length + actualIndex capture the layout-relevant changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actualIndex, items.length, reduceMotion]);

  return (
    <LazyMotion features={domAnimation} strict>
      <div className="relative" ref={containerRef}>
        {!reduceMotion &&
          segments.map((seg, i) => (
            <div
              key={`${seg.top}-${seg.color}`}
              aria-hidden
              className="pointer-events-none absolute left-[7px] w-[12px] overflow-hidden"
              style={{ top: seg.top, height: seg.height }}
            >
              <m.div
                className="absolute left-[4px] w-[4px] rounded-full blur-[2px]"
                style={{
                  top: 0,
                  height: '80%',
                  background: `linear-gradient(to bottom, transparent, var(--mantine-color-${seg.color}-4), transparent)`,
                  opacity: 0.85,
                }}
                // y% is relative to the element's own height (80% of segment):
                // -100%..131.25% of self ≡ the old -80%..105% of the segment
                animate={{ y: ['-100%', '131.25%'] }}
                transition={{
                  duration: SEGMENT_DURATION,
                  repeat: Infinity,
                  ease: 'linear',
                  delay: i * SEGMENT_DURATION,
                  repeatDelay: (segments.length - 1) * SEGMENT_DURATION,
                }}
              />
            </div>
          ))}

        <Timeline active={actualIndex} bulletSize={26} lineWidth={2}>
          {items.map((item, index) => {
            const reached = index <= actualIndex;
            const isCurrent = index === actualIndex;
            return (
              <Timeline.Item
                key={item.key}
                color={reached ? item.color : 'gray'}
                bullet={item.icon ?? STEP_ICONS[item.key]}
                title={
                  <Group gap={8} wrap="nowrap">
                    <Text size="xs" fw={700} tt="uppercase" c={reached ? undefined : 'dimmed'} className="tracking-wider">
                      {item.label}
                    </Text>
                    <Badge
                      size="xs"
                      radius="sm"
                      color={reached ? item.color : 'gray'}
                      variant="light"
                      className="flex-shrink-0"
                      leftSection={
                        isLive && isCurrent ? (
                          <span
                            aria-hidden
                            className="inline-flex h-1.5 w-1.5 rounded-full motion-safe:animate-pulse"
                            style={{ backgroundColor: 'currentColor' }}
                          />
                        ) : undefined
                      }
                    >
                      {item.stateLabel}
                    </Badge>
                  </Group>
                }
              >
                <m.div
                  initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + index * 0.08, duration: 0.3, ease: 'easeOut' }}
                >
                  <Text size="sm" fw={600}>{item.timestamp}</Text>
                  {isCurrent && (
                    <Text size="xs" c="dimmed" mt={2} className="leading-4">{item.body}</Text>
                  )}
                </m.div>
              </Timeline.Item>
            );
          })}
        </Timeline>
      </div>
    </LazyMotion>
  );
}
