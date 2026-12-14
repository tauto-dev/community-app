import { brandVar } from '@tauto/ui/tokens';
import { colors } from '@/config/app.config';

const PALETTE: Record<string, string> = {
  // status — aligned with CSS chart vars (emitted by generateRootCss)
  succeeded: "var(--chart-succeeded)",
  failed: "var(--chart-failed)",
  running: "var(--chart-running)",
  pending: "var(--chart-pending)",
  cancelled: "var(--chart-cancelled)",
  timeout: "var(--chart-timeout)",
  // target
  "Managed cluster": "var(--chart-cloud)",
  "External runner": "var(--chart-external)",
  tauto: "var(--chart-total)",
  customer: "var(--chart-external)",
};

// Fallback palette for unlabeled slices (brand steps follow the user's accent)
const FALLBACK_COLORS = [
  brandVar(500), brandVar(600), colors.chart.external,
  colors.status.success, colors.status.pending, colors.status.error,
  colors.status.cancelled, colors.status.timeout, brandVar(200), brandVar(300),
];

export function getColor(label: string | null | undefined, idx: number): string {
  const fallback = FALLBACK_COLORS[idx % FALLBACK_COLORS.length] ?? brandVar(500);
  if (!label) return fallback;
  return PALETTE[label] ?? PALETTE[label.toLowerCase()] ?? fallback;
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds < 0) return "0s";
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) {
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    return s > 0 ? `${m}m ${s}s` : `${m}m`;
  }
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
