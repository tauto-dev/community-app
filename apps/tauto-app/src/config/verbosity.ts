/**
 * Ansible verbosity level definitions — single source of truth.
 *
 * Colors are hex values from the colour config (packages/ui colors.config.ts),
 * so they work both:
 *   - As Mantine RingProgress/Badge `color` props  (resolved by Mantine runtime)
 *   - In inline `style={{ color }}` and gradient string interpolations
 *
 * The `mantineColor` field is the equivalent Mantine color key for props that
 * accept Mantine color tokens (e.g. <Badge color={level.mantineColor} />).
 */
import { brandVar } from '@tauto/ui/tokens';
import { colors } from '@/config/app.config';

const s = colors.scales;

export interface VerbosityLevel {
  value: number;
  label: string;
  description: string;
  /** Colour from colors.config.ts (hex, or a brand CSS variable) — for inline styles and gradients. */
  color: string;
  /** Mantine color key — for component `color` props. */
  mantineColor: string;
  /** Ring fill % for the verbosity ring-progress indicator. */
  ring: number;
}

export const VERBOSITY_LEVELS: VerbosityLevel[] = [
  { value: 0, label: 'Silent',   description: 'No extra output',              color: s.gray[5],   mantineColor: 'gray',   ring: 0   },
  { value: 1, label: 'Minimal',  description: 'Basic task results',           color: brandVar(500), mantineColor: 'blue',   ring: 25  },
  { value: 2, label: 'Detailed', description: 'Task input & output',          color: s.violet[5], mantineColor: 'grape', ring: 50  },
  { value: 3, label: 'Debug',    description: 'Connection & execution info',  color: s.orange[5], mantineColor: 'orange', ring: 75  },
  { value: 4, label: 'Trace',    description: 'Everything incl. WinRM',       color: s.red[5],    mantineColor: 'red',    ring: 100 },
];

export const VERBOSITY_SECTION_TABS = [
  { key: 'behavior'    as const, label: 'Behavior',    color: s.violet[5], mantineColor: 'grape' },
  { key: 'filters'     as const, label: 'Filters',     color: brandVar(500), mantineColor: 'blue'   },
  { key: 'perf'        as const, label: 'Performance', color: s.orange[5], mantineColor: 'orange' },
];
