"use client";

import { Text, Tooltip } from "@mantine/core";
import { AUTO_REFRESH_INTERVAL_MS } from "./useAutoRefreshTable";

/**
 * Ambient "this table is updating itself" marker for the entity toolbar.
 *
 * Rendered only while useAutoRefreshTable actually has a timer armed, so it
 * answers the question the auto-refresh otherwise leaves open — why did that
 * row just change on its own? It disappears once every row reached a final
 * state, which is also the moment polling stops.
 *
 * Colour comes from the running-status tokens, tying it to the same rows that
 * caused it to appear (the Duration cell's breathing clock uses the same set).
 */
export function LiveRefreshIndicator({
  label = "Live",
  description,
  tone = "running",
}: {
  label?: string;
  description?: string;
  /**
   * `muted` drops the running-status green and the breathing dot — for a
   * degraded state, where the confident green would claim more freshness than
   * the view actually has.
   */
  tone?: "running" | "muted";
} = {}) {
  const isMuted = tone === "muted";
  const seconds = Math.round(AUTO_REFRESH_INTERVAL_MS / 1000);
  // The dot is decorative and the tooltip is hover-only (the pill is not
  // focusable), so this sentence is the only description a screen reader or
  // keyboard user ever gets. It lives *inside* the live region rather than in
  // an aria-label, because a label on a region is announced in place of its
  // content — which would bury the explanation this exists to give.
  const text =
    description ??
    `Live — this list updates itself every ${seconds} seconds while runs are in progress`;

  return (
    <Tooltip label={text} withArrow position="bottom" openDelay={200}>
      <span
        role="status"
        className={`inline-flex items-center gap-1.5 rounded-full${isMuted ? ' border border-line' : ''}`}
        style={{
          flexShrink: 0,
          padding: '4px 10px',
          color: isMuted ? 'var(--text-secondary)' : 'var(--color-status-running)',
          backgroundColor: isMuted ? 'var(--bg-surface)' : 'var(--color-status-running-bg)',
          ...(isMuted
            ? {}
            : { border: '1px solid var(--color-status-running-border)' }),
        }}
      >
        <span
          aria-hidden="true"
          className={`inline-block rounded-full${isMuted ? '' : ' motion-safe:animate-breathe'}`}
          style={{ width: 6, height: 6, backgroundColor: 'currentColor' }}
        />
        <Text size="xs" fw={500} c="inherit" style={{ whiteSpace: 'nowrap' }} aria-hidden="true">
          {label}
        </Text>
        <span className="sr-only">{text}</span>
      </span>
    </Tooltip>
  );
}
