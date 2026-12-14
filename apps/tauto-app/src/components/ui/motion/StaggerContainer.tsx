'use client';

import { LazyMotion, domAnimation, m } from 'framer-motion';
import type { ReactNode, CSSProperties } from 'react';

import type { Variants } from 'framer-motion';

interface StaggerContainerProps {
  children: ReactNode;
  /** Delay between children in seconds (default: 0.05) */
  stagger?: number;
  /** Initial delay before the first child animates (default: 0.1) */
  delayChildren?: number;
  className?: string;
  style?: CSSProperties;
}

const containerVariants: Variants = {
  hidden: {},
  visible: (custom: { stagger: number; delayChildren: number }) => ({
    transition: {
      staggerChildren: custom.stagger,
      delayChildren: custom.delayChildren,
    },
  }),
};

/**
 * Orchestrates staggered spring entrance for child motion.div elements.
 * Children should use `staggerItemVariants` as their variants prop.
 */
export function StaggerContainer({
  children,
  stagger = 0.05,
  staggerMs,
  delayChildren = 0.1,
  className,
  style,
}: StaggerContainerProps & { staggerMs?: never }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        custom={{ stagger, delayChildren }}
        className={className}
        style={style}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
