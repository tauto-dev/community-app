import type { BadgeProps } from '@mantine/core';

export type DiffSide = 'previous' | 'current';

export const DIFF_DEFAULT_SKIP_KEYS = ['id', 'createdAt', 'createdBy', 'updatedAt', 'updatedBy'] as const;

export const DIFF_VIEW_MODE_OPTIONS = [
  { label: 'Side by side', value: 'side-by-side' },
  { label: 'Inline', value: 'inline' },
] as const;

export const DIFF_STATUS_BADGE_META = {
  addition: { color: 'green', label: 'Addition' },
  deletion: { color: 'red', label: 'Deletion' },
  modified: { color: 'blue', label: 'Modified' },
  unchanged: { color: 'gray', label: 'Unchanged' },
} as const satisfies Record<string, { color: BadgeProps['color']; label: string }>;

export const DIFF_SIDE_META = {
  previous: { label: 'Revision' },
  current: { label: 'Current' },
} as const satisfies Record<DiffSide, { label: string }>;

export const DIFF_EMPTY_FALLBACK = '(empty)';
export const DIFF_MOBILE_MEDIA_QUERY = '(max-width: 768px)';

// Surface tokens are theme-aware (--bg-surface-rgb flips with the colour
// scheme), so the paired `dark:bg-slate-*` variants these used to carry are not
// translated — they are simply unnecessary. `bg-surface` is the elevated
// surface (was white / slate-900) and `bg-surface-2` the tinted one
// (was slate-50 / slate-900-950).
export const DIFF_HEADER_CLASS = 'sticky top-0 z-20 rounded-md border border-line bg-surface/95 p-3 backdrop-blur';
export const DIFF_FIELD_CARD_CLASS = 'border-line bg-surface-2/70';
export const DIFF_PANE_CLASS = 'border-line !bg-surface';
export const DIFF_INLINE_PANEL_CLASS = 'border-line bg-surface-2/60';
export const DIFF_LINE_WRAPPER_CLASS = 'font-mono text-[12px] leading-6 border border-line dark:border-line rounded-sm overflow-hidden';
