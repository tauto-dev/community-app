'use client';

import { Group, Tooltip } from '@mantine/core';

interface WorkspaceToggleButtonProps {
  enabled: boolean;
  onToggle: () => void;
  canWrite: boolean;
  writeDisabledReason?: string;
  /** True while a toggle mutation is in flight — blocks pointer events. */
  loading: boolean;
  ariaLabel: string;
  /** In-button label, e.g. "SSO enabled" / "SSO disabled". */
  label: string;
  /** Tooltip shown when currently enabled (explains what disabling does). */
  enabledHint: string;
  /** Tooltip shown when currently disabled (explains what enabling does). */
  disabledHint: string;
  /** Tooltip max width; matches the per-card copy length. */
  tooltipWidth?: number;
}

/**
 * The pill toggle shared by the workspace SSO and Kubernetes cards. Native
 * `<button>` (not Mantine) so CSS classes own every transition and React never
 * writes the `transition` property during re-renders. Visual state is driven
 * entirely by `enabled`.
 */
export function WorkspaceToggleButton({
  enabled,
  onToggle,
  canWrite,
  writeDisabledReason,
  loading,
  ariaLabel,
  label,
  enabledHint,
  disabledHint,
  tooltipWidth = 240,
}: WorkspaceToggleButtonProps) {
  const tooltipLabel = !canWrite
    ? (writeDisabledReason ?? 'Read-only access')
    : enabled
      ? enabledHint
      : disabledHint;

  return (
    <Tooltip label={tooltipLabel} withArrow position="bottom" multiline w={tooltipWidth}>
      <button
        type="button"
        onClick={onToggle}
        aria-label={ariaLabel}
        aria-pressed={enabled}
        data-enabled={enabled ? 'true' : 'false'}
        data-readonly={!canWrite ? 'true' : undefined}
        disabled={false}
        className={`sso-toggle-row${enabled ? ' sso-toggle-row--on' : ''}`}
        style={{
          pointerEvents: !canWrite || loading ? 'none' : undefined,
          opacity: !canWrite ? 0.6 : 1,
        }}
      >
        <Group gap={8} wrap="nowrap" style={{ minWidth: 0 }}>
          <span className={`sso-status-dot${enabled ? ' sso-status-dot--on' : ''}`} />
          <span
            className="sso-toggle-label"
            style={{ userSelect: 'none', fontSize: 12, fontWeight: 600 }}
          >
            {label}
          </span>
        </Group>
        <span aria-hidden className={`sso-track${enabled ? ' sso-track--on' : ''}`}>
          <span className={`sso-thumb${enabled ? ' sso-thumb--on' : ''}`} />
        </span>
      </button>
    </Tooltip>
  );
}
