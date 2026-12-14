"use client";
import { useState } from 'react';
import { Table, Flex, Tooltip } from '@mantine/core';
import PermissionLevelControl from './PermissionLevelControl';
import PermissionLevelBadge from './PermissionLevelBadge';
import { Level } from './types';
import { flagsToLevel } from './utils';

interface PermissionRowProps {
  endpoint: string;
  value: string;
  displayName?: string;
  disabled?: boolean;
  /** Alternates the row band color so long endpoint lists stay scannable. */
  even?: boolean;
  modified?: boolean;
  /** Flags required on this endpoint that cannot be unchecked (e.g. admin role floor). */
  lockedFlags?: string;
  /** Flags the caller is authorized to select for this endpoint. */
  allowedFlags?: string;
  onLevelChange: (endpoint: string, level: Level) => void;
}

export default function PermissionRow({ endpoint, value, displayName, disabled, even, modified, lockedFlags, allowedFlags, onLevelChange }: PermissionRowProps) {
  const [hovered, setHovered] = useState(false);
  // Inline style + JS hover state rather than Tailwind classes: Mantine's
  // own Table styles land at the same specificity, so which one wins comes
  // down to stylesheet order. An inline style is never subject to that.
  const rowBg = hovered ? 'var(--bg-hover)' : even ? 'var(--bg-surface-2)' : 'var(--bg-surface)';
  const displayLabel = displayName || endpoint;

  return (
    <Table.Tr
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="transition-colors"
      style={{ backgroundColor: rowBg }}
    >
      <Table.Td>
        <div className="flex items-center gap-1.5 min-w-0">
          {/* `min-w-0` on the flex parent is what actually lets this
              truncate — a flex item's default `min-width: auto` refuses to
              shrink below its content, so `truncate` alone does nothing and
              a long name wraps, leaving rows at uneven heights in the fixed
              40% column. `title` keeps the full name reachable. */}
          <span className="truncate text-sm font-medium text-content-primary tracking-tight" title={displayLabel}>{displayLabel}</span>
          {modified && (
            // A dot, not a pencil — a pencil icon reads as "click to edit"
            // (an affordance), which this isn't; the whole row is already
            // editable via the control. A dot is the established "changed
            // since baseline" signal (VSCode's unsaved-tab dot, etc.) and
            // doesn't compete with that meaning.
            <Tooltip label="Changed from the original value" withArrow openDelay={300}>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand-500 shrink-0" role="img" aria-label="Changed from the original value" />
            </Tooltip>
          )}
        </div>
      </Table.Td>
      <Table.Td>
        <Flex justify="center">
          {disabled ? (
            <PermissionLevelBadge level={flagsToLevel(value)} />
          ) : (
            <PermissionLevelControl
              endpoint={endpoint}
              displayLabel={displayLabel}
              value={flagsToLevel(value)}
              floor={lockedFlags !== undefined ? flagsToLevel(lockedFlags) : undefined}
              ceiling={allowedFlags !== undefined ? flagsToLevel(allowedFlags) : undefined}
              onChange={onLevelChange}
            />
          )}
        </Flex>
      </Table.Td>
    </Table.Tr>
  );
}
