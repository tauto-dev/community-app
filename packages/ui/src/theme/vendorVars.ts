/**
 * Third-party widgets' colour variables, pointed at the semantic tokens so
 * they follow colors.config.ts and the colour scheme (these read the
 * scheme-aware bg, border and text variables, so one block serves both).
 * @xyflow/react: canvas background, edges, handles, controls, minimap.
 */
export const vendorVars: Record<string, string> = {
  '--xy-background-color': 'var(--bg-page)',
  '--xy-background-pattern-dots-color': 'var(--border-strong)',
  '--xy-background-pattern-lines-color': 'var(--border-default)',
  '--xy-background-pattern-cross-color': 'var(--border-default)',
  '--xy-edge-stroke': 'var(--border-strong)',
  '--xy-edge-stroke-selected': 'var(--text-muted)',
  '--xy-connectionline-stroke': 'var(--color-brand-400)',
  '--xy-handle-background-color': 'var(--text-muted)',
  '--xy-handle-border-color': 'var(--bg-surface)',
  '--xy-edge-label-background-color': 'var(--bg-surface)',
  '--xy-edge-label-color': 'var(--text-primary)',
  '--xy-minimap-background-color': 'var(--bg-surface)',
  '--xy-minimap-mask-background-color': 'rgb(var(--bg-page-rgb) / 0.6)',
  '--xy-controls-button-background-color': 'var(--bg-surface)',
  '--xy-controls-button-background-color-hover': 'var(--bg-surface-2)',
  '--xy-controls-button-color': 'var(--text-primary)',
  '--xy-controls-button-color-hover': 'var(--text-primary)',
  '--xy-controls-button-border-color': 'var(--border-default)',
  '--xy-controls-box-shadow': 'var(--shadow-sm)',
  '--xy-attribution-background-color': 'rgb(var(--bg-surface-rgb) / 0.5)',
};
