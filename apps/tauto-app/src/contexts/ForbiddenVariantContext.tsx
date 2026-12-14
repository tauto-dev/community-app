'use client';

/**
 * ForbiddenVariant context
 *
 * Controls whether `ForbiddenResource` renders as a full-page panel or a
 * compact inline panel.  The default is `'page'` (full-page).
 *
 * Wrap any area that contains multiple resource sections (e.g. the workspace
 * management page) with `<ForbiddenPanelScope>` so every `ForbiddenResource`
 * inside it automatically renders in compact/inline mode — without needing the
 * `compact` prop threaded through every layer.
 *
 * Usage:
 *   // In a multi-section page:
 *   <ForbiddenPanelScope>
 *     <OpsHealthSection ... />
 *     <MetricsSection ... />
 *   </ForbiddenPanelScope>
 *
 *   // ForbiddenResource inside those sections auto-picks 'panel' mode.
 *   // Outside the scope it defaults to 'page' (full-panel).
 */

import { createContext, useContext } from 'react';

export type ForbiddenVariant = 'page' | 'panel';

const ForbiddenVariantContext = createContext<ForbiddenVariant>('page');

/** Provider that marks all child ForbiddenResource instances as inline panels. */
export function ForbiddenPanelScope({ children }: { children: React.ReactNode }) {
  return (
    <ForbiddenVariantContext.Provider value="panel">
      {children}
    </ForbiddenVariantContext.Provider>
  );
}

/** Returns the current ForbiddenResource variant from context. */
export function useForbiddenVariant(): ForbiddenVariant {
  return useContext(ForbiddenVariantContext);
}
