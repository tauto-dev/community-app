"use client";

import { useEffect, useRef } from "react";
import { MotionConfig, useAnimationFrame } from "framer-motion";
import Lenis from "lenis";
import type { ReactNode } from "react";

/**
 * Drives the Lenis smooth-scroll instance off framer-motion's RAF loop so
 * both systems stay in sync. Lenis is disabled when the user prefers reduced
 * motion — native scroll is perfectly fine in that case.
 */
function LenisDriver() {
  // Must be useRef — a plain object literal is recreated every render,
  // so the useAnimationFrame closure would always capture { current: null }.
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
      // Don't steal scroll from nested elements that have data-lenis-prevent
      prevent: (node) => node.hasAttribute("data-lenis-prevent"),
    });

    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Tick Lenis inside framer-motion's RAF so scroll and animations are in sync
  useAnimationFrame((time) => {
    lenisRef.current?.raf(time);
  });

  return null;
}

/**
 * Wraps children with framer-motion's MotionConfig + Lenis smooth scroll.
 * `reducedMotion="user"` automatically respects the OS
 * prefers-reduced-motion setting for ALL nested motion components.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LenisDriver />
      {children}
    </MotionConfig>
  );
}
