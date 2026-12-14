'use client';

import { Badge } from '@mantine/core';
import {
  HiOutlineBan,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineExclamationCircle,
  HiOutlinePencilAlt,
  HiOutlineQuestionMarkCircle,
  HiOutlineRefresh,
  HiOutlineXCircle,
} from 'react-icons/hi';
import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

export interface StatusConfig {
  /** CSS variable key suffix — maps to --color-status-{key}, --color-status-{key}-bg, etc. */
  cssKey: string;
  label: string;
  icon: ReactNode;
  /** When true the badge receives a pulsing ring animation */
  live?: boolean;
}

// Maps status strings to their CSS variable key (matches generateRootCss emitted vars).
// e.g. cssKey 'success' → var(--color-status-success), var(--color-status-success-bg), etc.
const STATUS_CONFIGS: Record<string, StatusConfig> = {
  succeeded:           { cssKey: 'success',   label: 'Succeeded',        icon: <HiOutlineCheckCircle size={14} /> },
  succeed:             { cssKey: 'success',   label: 'Succeeded',        icon: <HiOutlineCheckCircle size={14} /> },
  success:             { cssKey: 'success',   label: 'Success',          icon: <HiOutlineCheckCircle size={14} /> },
  accepted:            { cssKey: 'success',   label: 'Accepted',         icon: <HiOutlineCheckCircle size={14} /> },
  failed:              { cssKey: 'error',     label: 'Failed',           icon: <HiOutlineXCircle size={14} /> },
  error:               { cssKey: 'error',     label: 'Error',            icon: <HiOutlineXCircle size={14} /> },
  connection_error:    { cssKey: 'error',     label: 'Connection Error', icon: <HiOutlineXCircle size={14} /> },
  stopped:             { cssKey: 'cancelled', label: 'Stopped',          icon: <HiOutlineXCircle size={14} /> },
  cancelled:           { cssKey: 'cancelled', label: 'Cancelled',        icon: <HiOutlineXCircle size={14} /> },
  pending:             { cssKey: 'pending',   label: 'Pending',          icon: <HiOutlineClock size={14} /> },
  pending_invitation:  { cssKey: 'pending',   label: 'Pending',          icon: <HiOutlineClock size={14} /> },
  queued:              { cssKey: 'pending',   label: 'Queued',           icon: <HiOutlineClock size={14} /> },
  running: {
    cssKey: 'running',
    label: 'Running',
    icon: <HiOutlineRefresh size={14} className="animate-spin-smooth" />,
    live: true,
  },
  // Ansible per-task outcomes. These are task-level, not run-level, so they sit
  // alongside the run statuses above rather than replacing any of them.
  // There is no --color-status-changed var; 'changed' borrows the pending (amber)
  // scale, which matches Ansible's own yellow, and stays distinguishable from
  // 'ok' by icon and label as well as colour.
  ok:          { cssKey: 'success',   label: 'OK',          icon: <HiOutlineCheckCircle size={14} /> },
  changed:     { cssKey: 'pending',   label: 'Changed',     icon: <HiOutlinePencilAlt size={14} /> },
  skipped:     { cssKey: 'unknown',   label: 'Skipped',     icon: <HiOutlineBan size={14} /> },
  unreachable: { cssKey: 'error',     label: 'Unreachable', icon: <HiOutlineExclamationCircle size={14} /> },
};

const FALLBACK_CONFIG: StatusConfig = {
  cssKey: 'unknown',
  label: 'Unknown',
  icon: <HiOutlineQuestionMarkCircle size={14} />,
};

export interface StatusBadgeProps {
  status: string;
  /** Override any field in the resolved config */
  overrides?: Partial<StatusConfig>;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function StatusBadge({ status, overrides, size = 'md', className }: StatusBadgeProps) {
  const resolved = {
    ...(STATUS_CONFIGS[status?.toLowerCase()] ?? { ...FALLBACK_CONFIG, label: status || 'Unknown' }),
    ...overrides,
  };

  const key = resolved.cssKey;

  return (
    <span
      className={cn(
        'inline-flex rounded-full',
        resolved.live && 'motion-safe:animate-ring-pulse',
        className,
      )}
    >
      <Badge
        variant="light"
        size={size}
        radius="md"
        leftSection={resolved.icon}
        style={{
          color:           `var(--color-status-${key}-text)`,
          backgroundColor: `var(--color-status-${key}-bg)`,
          borderColor:     `var(--color-status-${key}-border)`,
        }}
      >
        {resolved.label}
      </Badge>
    </span>
  );
}
