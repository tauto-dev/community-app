'use client';

import { Tooltip } from '@mantine/core';
import {
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineExclamationCircle,
  HiOutlineMinusCircle,
  HiOutlineQuestionMarkCircle,
} from 'react-icons/hi';
import type { ReactNode } from 'react';
import type { OsEolStatus } from '@/types';

/**
 * Hosts-list "OS" cell: gathered OS name + version with an at-a-glance support
 * indicator. Never relies on colour alone — every state has its own icon and a
 * spelled-out tooltip. Reads the whole row: the OS is spread across
 * os_name / os_version / eol_status / eol_date.
 */

interface StatusMeta {
  cssKey: string; // -> var(--color-status-{cssKey})
  label: string;
  icon: ReactNode;
  /** tint the version text too — reserved for the one state worth interrupting a scan */
  emphasizeText?: boolean;
}

const ICON_SIZE = 14;

const STATUS_META: Record<OsEolStatus, StatusMeta> = {
  supported: {
    cssKey: 'success',
    label: 'Up to date',
    icon: <HiOutlineCheckCircle size={ICON_SIZE} />,
  },
  approaching: {
    cssKey: 'pending',
    label: 'Nearing end of life',
    icon: <HiOutlineClock size={ICON_SIZE} />,
  },
  eol: {
    cssKey: 'error',
    label: 'Out of date — past end of life',
    icon: <HiOutlineExclamationCircle size={ICON_SIZE} />,
    emphasizeText: true,
  },
  unknown: {
    cssKey: 'unknown',
    label: 'Support status unknown',
    icon: <HiOutlineQuestionMarkCircle size={ICON_SIZE} />,
  },
};

const NO_DATA_HINT =
  'No system data yet. It fills in automatically after a play runs against this host, unless the playbook sets gather_facts: false.';

interface HostOsRow {
  os_name?: string | null;
  os_version?: string | null;
  eol_status?: OsEolStatus | null;
  eol_date?: string | null;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short' });
}

export default function HostOsCell({ entity }: { entity: HostOsRow }) {
  const { os_name, os_version, eol_status, eol_date } = entity;

  if (!os_name && !os_version) {
    // Absent, not broken — keep it quiet, but echo the icon+text shape of the
    // populated cells so the column still scans as one thing.
    return (
      <Tooltip label={NO_DATA_HINT} withArrow multiline w={260} position="top-start">
        <span
          className="inline-flex items-center gap-1.5 whitespace-nowrap text-content-tertiary select-none"
          aria-label={`Not gathered. ${NO_DATA_HINT}`}
        >
          <HiOutlineMinusCircle size={ICON_SIZE} aria-hidden className="shrink-0 opacity-70" />
          <span className="italic">Not gathered</span>
        </span>
      </Tooltip>
    );
  }

  const status: OsEolStatus = eol_status ?? 'unknown';
  const meta = STATUS_META[status];
  const name = [os_name, os_version].filter(Boolean).join(' ') || 'Unknown OS';
  const dateSuffix = eol_date ? ` · EOL ${formatDate(eol_date)}` : '';

  return (
    <Tooltip
      label={
        <span>
          <strong>{name}</strong>
          <br />
          {meta.label}
          {dateSuffix}
        </span>
      }
      withArrow
      position="top-start"
    >
      <span
        className="inline-flex items-center gap-1.5 whitespace-nowrap"
        tabIndex={0}
        aria-label={`${name} — ${meta.label}${dateSuffix}`}
      >
        <span
          aria-hidden
          className="inline-flex shrink-0"
          style={{ color: `var(--color-status-${meta.cssKey})` }}
        >
          {meta.icon}
        </span>
        <span
          style={{
            color: meta.emphasizeText
              ? `var(--color-status-${meta.cssKey})`
              : 'var(--text-primary)',
            fontWeight: meta.emphasizeText ? 500 : undefined,
          }}
        >
          {name}
        </span>
      </span>
    </Tooltip>
  );
}
