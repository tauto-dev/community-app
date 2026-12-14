'use client';

import { useEffect } from 'react';
import { applyAccent, currentAccent } from '@tauto/ui/theme';
import type { Accent } from '@tauto/ui/tokens';

/**
 * Aligns the painted accent (cookie, applied before paint) with the one saved
 * on the account, so a new device or browser converges after its first
 * authenticated page load. Renders nothing.
 */
export function AccentSync({ accent }: { accent: Accent | null }) {
  useEffect(() => {
    if (accent && accent !== currentAccent()) applyAccent(accent);
  }, [accent]);
  return null;
}
