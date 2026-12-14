"use client";

import { useEffect, useRef, useCallback } from "react";

/**
 * Thin scroll-progress bar fixed at the top of the viewport.
 * Uses a passive scroll listener + requestAnimationFrame for smooth updates.
 * Falls back gracefully on all browsers.
 */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);
  const rafId = useRef(0);

  const idleTimeout = useRef(0);

  const update = useCallback(() => {
    const el = barRef.current;
    if (!el) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
    el.style.transform = `scaleX(${progress})`;
  }, []);

  useEffect(() => {
    const el = barRef.current;
    const onScroll = () => {
      if (el) el.style.willChange = "transform";
      cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(update);
      window.clearTimeout(idleTimeout.current);
      // Scrolling has a natural start/end, unlike a hover — so "active" is
      // approximated with a short idle window instead of a discrete event.
      idleTimeout.current = window.setTimeout(() => {
        if (el) el.style.willChange = "auto";
      }, 200);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId.current);
      window.clearTimeout(idleTimeout.current);
    };
  }, [update]);

  return (
    <div
      ref={barRef}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[var(--color-brand-600)]"
      style={{ transform: "scaleX(0)" }}
      aria-hidden="true"
    />
  );
}
