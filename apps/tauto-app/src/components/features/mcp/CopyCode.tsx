'use client';

import { Button, CopyButton } from '@mantine/core';
import { HiOutlineCheck, HiOutlineClipboardCopy } from 'react-icons/hi';

interface CopyCodeProps {
  /** Where the snippet goes: "Terminal", a file path, "Server URL"... */
  label: string;
  value: string;
  /** 'brand' marks the one value a page is about (e.g. the MCP server URL). */
  tone?: 'neutral' | 'brand';
}

/** Config-scale classes only (colors.config.ts via the Tailwind preset). */
const TONES = {
  neutral: { box: 'border-line bg-surface-2', bar: 'border-line', label: 'text-content-muted' },
  brand: {
    box: 'border-brand-200 bg-brand-50 dark:border-brand-800 dark:bg-brand-900/40',
    bar: 'border-brand-200 dark:border-brand-800',
    label: 'font-semibold text-brand-600 dark:text-brand-300',
  },
} as const;

/**
 * A copyable snippet with a header bar naming its destination. The copy
 * button sits in the bar (full-height hit area) and its label flips to
 * "Copied", announced politely to screen readers.
 */
export function CopyCode({ label, value, tone = 'neutral' }: CopyCodeProps) {
  const t = TONES[tone];
  return (
    <div className={`overflow-hidden rounded-lg border ${t.box}`}>
      <div className={`flex min-h-11 items-center justify-between gap-3 border-b pl-3 ${t.bar}`}>
        {/* File paths read as code; plain destinations ("Terminal", "Server URL") don't. */}
        <span className={`truncate text-xs ${t.label} ${/[/.]/.test(label) ? 'font-mono' : 'font-medium'}`}>
          {label}
        </span>
        <CopyButton value={value} timeout={2000}>
          {({ copied, copy }) => (
            <Button
              variant="subtle"
              size="sm"
              h={44}
              radius={0}
              onClick={copy}
              color={copied ? 'green' : 'gray'}
              leftSection={copied ? <HiOutlineCheck size={16} aria-hidden /> : <HiOutlineClipboardCopy size={16} aria-hidden />}
              aria-label={copied ? `Copied ${label}` : `Copy ${label}`}
            >
              <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
            </Button>
          )}
        </CopyButton>
      </div>
      <pre
        tabIndex={0}
        aria-label={label}
        className="m-0 overflow-x-auto px-4 py-3 font-mono text-[13px] leading-6 text-content-primary selection:bg-brand-100 dark:selection:bg-brand-900"
      >
        <code>{value}</code>
      </pre>
    </div>
  );
}
