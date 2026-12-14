import { brandVar } from '@tauto/ui/tokens';
import { colors } from '@/config/app.config';

// ── Chart color palette (resolved from design tokens) ────────────
// Values from the colour config; brand steps are CSS variables so they follow
// the user's accent (SVG fill/stroke/stop-color resolve var()).
export const CHART = {
  total:    brandVar(500),          // overall aggregate — brand primary
  cloud:    brandVar(600),          // cloud-compute dimension — brand pressed shade
  external: colors.chart.external,  // external runner — fixed sky-blue (cross-brand)
  playbook: colors.chart.playbook,  // playbook-only (billed) time — fixed amber (cross-brand)
  accent:   brandVar(300),
  // Tick labels render as DOM text — CSS variables work here
  muted:    'var(--text-muted)',
} as const;

// Explicit locale + UTC timeZone so the server-rendered tick labels match
// the client's first render exactly — Intl.DateTimeFormat(undefined, ...)
// resolves the runtime's locale/timezone, which differs between server and
// browser and causes a hydration mismatch.
const DAY_FMT = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", timeZone: "UTC" });

const DAY_TIME_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

export function formatPeriodLabel(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const d = new Date(`${value}T00:00:00Z`);
    if (!Number.isNaN(d.getTime())) {
      return DAY_FMT.format(d);
    }
  }
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}/.test(value)) {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) {
      return DAY_TIME_FMT.format(d);
    }
  }
  return value;
}
