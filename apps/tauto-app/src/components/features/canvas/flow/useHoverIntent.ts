"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hover that survives the trip from a card (or a line) to its floating icons:
 * leaving waits a moment, and entering the icons cancels it.
 */
export function useHoverIntent(delay = 150) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => clear, []);
  return {
    open,
    enter: () => {
      clear();
      setOpen(true);
    },
    leave: () => {
      clear();
      timer.current = setTimeout(() => setOpen(false), delay);
    },
  };
}
