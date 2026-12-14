export type PermissionFlag = 'r' | 'w' | 'd';
export type PermissionsMap = Record<string, string>; // endpoint -> concatenated flags
export type Level = 'none' | 'read' | 'read_write' | 'full';

// Ordinal — access is a ladder (none ≤ read ≤ read_write ≤ full), not three
// independent booleans. Array order doubles as the comparison used to work
// out which segments a floor/ceiling constraint disables.
export const LEVEL_ORDER: Level[] = ['none', 'read', 'read_write', 'full'];

export interface LevelMeta { label: string; shortLabel: string; abbr: string; bg: string; fg: string }

// One color per permission TYPE, not one hue escalating: read = baseline
// grant (brand), write = caution (pending), delete = destructive (error) —
// the risk-tier convention the app already uses for run states. Every
// granted rung renders at full saturation, including the lower rungs a
// higher selection implies, because dimming them reads as "not granted".
// Each rung is named for what it ADDS, so the word "Delete" always stays
// visible somewhere in the control (it still grants rwd, not bare d).
//
// `fg` is per-level, not one shared value, purely to clear WCAG AA on 12px
// text: a single off-white gave amber 1.57:1 and red 2.75:1. Amber takes
// dark text instead, and red is darkened so white clears it. Measured:
// none 13.9, read 8.0, read_write 7.9, full 6.1. Changing either half of a
// pair re-opens that question — check contrast before editing a color here.
// The 12%-tint `-bg` status tokens are deliberately not used: a pale wash
// reads as "not granted", the opposite of what a granted rung must say.
export const LEVEL_META: Record<Level, LevelMeta> = {
  none:       { label: 'No access',                    shortLabel: 'None',   abbr: 'N', bg: 'var(--bg-surface-2)',         fg: 'var(--text-primary)' },
  read:       { label: 'Read',                         shortLabel: 'Read',   abbr: 'R', bg: 'var(--color-brand-500)',      fg: 'var(--text-on-gradient)' },
  read_write: { label: 'Read + Write',                 shortLabel: 'Edit',   abbr: 'E', bg: 'var(--color-status-pending)',  fg: 'var(--text-primary)' },
  full:       { label: 'Read + Write + Delete (Full)', shortLabel: 'Delete', abbr: 'D', bg: 'color-mix(in srgb, var(--color-status-error) 75%, black)', fg: 'var(--text-on-gradient)' },
};
