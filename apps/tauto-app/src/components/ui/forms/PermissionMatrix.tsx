"use client";

import { useRef, useState, useMemo } from 'react';
import { Box, Table, Text, Badge, Group } from '@mantine/core';
import PermissionPresetBar from './permissions/PermissionPresetBar';
import PermissionRow from './permissions/PermissionRow';
import { Level, LEVEL_META, LEVEL_ORDER, PermissionsMap } from './permissions/types';
import { normalizeFlags, levelToFlags } from './permissions/utils';

interface PermissionMatrixProps {
  endpoints: string[];
  value: PermissionsMap;
  onChange: (value: PermissionsMap) => void;
  disabled?: boolean;
  displayNames?: Record<string, string>;
  hideControls?: boolean;
  /** Per-endpoint minimum flags that can never be unchecked (e.g. admin role floor). */
  lockedFlags?: PermissionsMap;
  /** Per-endpoint maximum flags that may be selected (e.g. token delegation ceiling). */
  allowedFlags?: PermissionsMap;
}

const EMPTY_DISPLAY_NAMES: Record<string, string> = {};

// Applied explicitly to every header cell rather than left to inherit from
// Thead alone — Mantine's Table renders each <th> with its own default
// background, which silently wins over a parent-level style for any cell
// that doesn't set its own.
const HEADER_BG = 'var(--color-brand-100)';

// A long endpoint name must not wrap the header into several lines — the
// detail page renders this matrix inside a narrow value column.
const HEADER_TRUNCATE = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } as const;

function constrainFlags(flags: string, allowed?: string): string {
  const normalized = normalizeFlags(flags);
  return allowed === undefined
    ? normalized
    : normalized.split('').filter((flag) => allowed.includes(flag)).join('');
}

export default function PermissionMatrix({ endpoints, value, onChange, disabled, displayNames = EMPTY_DISPLAY_NAMES, hideControls, lockedFlags, allowedFlags }: PermissionMatrixProps) {
  const [search, setSearch] = useState('');

  // `value` is the single source of truth (controlled component — every
  // mutation below calls onChange synchronously, so the parent's next render
  // feeds it straight back here). `internal` just fills in defaults for
  // endpoints the parent hasn't seen yet — a derived value, not local state,
  // so there's no effect and no risk of updating a parent mid-render.
  // Floor flags are unioned in so a locked resource can never display below
  // its required minimum, even if the incoming value is missing it.
  const internal = useMemo(() => {
    const next: PermissionsMap = {};
    endpoints.forEach(ep => {
      next[ep] = constrainFlags((value[ep] ?? '') + (lockedFlags?.[ep] ?? ''), allowedFlags?.[ep]);
    });
    return next;
  }, [endpoints, value, lockedFlags, allowedFlags]);

  // Snapshot of the values the form was opened with, captured once, used to
  // flag rows the user has changed since — a precise "what am I about to
  // submit" signal on an access-control surface.
  const initialValueRef = useRef<PermissionsMap>(internal);

  const filteredEndpoints = useMemo(() => !search
    ? endpoints
    : endpoints.filter(e => (displayNames[e] || e).toLowerCase().includes(search.toLowerCase())),
    [search, endpoints, displayNames]);

  // Applies ONLY to the rows currently visible. Applying to every endpoint
  // while a search filter hides most of them silently grants access the
  // user never saw — the rows change, their "modified" dots light up, and
  // all of it is off-screen behind the filter. On an access-control surface
  // that's an over-grant, not a convenience. With no search active,
  // filteredEndpoints === endpoints, so the unfiltered behaviour is
  // unchanged.
  const applyPreset = (flags: string) => {
    const next = { ...internal };
    filteredEndpoints.forEach(ep => {
      next[ep] = constrainFlags(flags + (lockedFlags?.[ep] ?? ''), allowedFlags?.[ep]);
    });
    onChange(next);
  };

  // Access is a single ordinal choice (none/read/read_write/full), not three
  // independent flags — the control already disables levels outside the
  // floor/ceiling range, `constrainFlags` here is just defense in depth.
  const handleLevelChange = (endpoint: string, level: Level) => {
    onChange({ ...internal, [endpoint]: constrainFlags(levelToFlags(level), allowedFlags?.[endpoint]) });
  };

  const configuredCount = useMemo(
    () => Object.values(internal).filter(v => v && v.length > 0).length,
    [internal]
  );

  if (!endpoints.length) return <Text c="dimmed" size="sm">No endpoints available.</Text>;

  return (
    <Box className="permission-matrix space-y-2">
      {!hideControls && (
        <Group justify="space-between" align="center" mb={4}>
          <PermissionPresetBar onPreset={applyPreset} search={search} setSearch={setSearch} disabled={disabled} scopeCount={filteredEndpoints.length} />
          <Badge variant="light" color="violet" size="sm" radius="sm">
            {configuredCount} / {endpoints.length} configured
          </Badge>
        </Group>
      )}
      {/* Only where the letters actually appear: the control abbreviates to
          N/R/E/D below `sm`, and touch devices never fire the per-segment
          tooltip that would otherwise explain them. Above `sm` the segments
          are already spelled out and a legend would just be noise, and the
          read-only view spells them out at every width. `aria-hidden` —
          each segment already carries its full name via aria-label. */}
      {!disabled && (
        <Group gap="md" className="sm:hidden" aria-hidden="true">
          {LEVEL_ORDER.map((level) => (
            <span key={level} className="text-xs text-content-muted">
              <span className="font-semibold text-content-primary">{LEVEL_META[level].abbr}</span>
              {' '}{LEVEL_META[level].shortLabel}
            </span>
          ))}
        </Group>
      )}
      {/* `overflow-clip`, not `overflow-hidden`: both clip the table's square
          corners to this rounded border, but `clip` does not create a scroll
          container, so `stickyHeader` still binds to the real scrolling
          ancestor (page or modal body) instead of to this wrapper. One clip
          here replaces per-corner border-radius on the Thead, both Th's and
          the last row's Td's — every one of which had to stay in sync or a
          square corner would peek out past the curve. */}
      <Box className="rounded-xl border border-line overflow-clip">
        <Table stickyHeader verticalSpacing={disabled ? 'sm' : 'xs'} style={{ tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <Table.Thead style={{ backgroundColor: HEADER_BG, borderBottom: '1px solid var(--color-brand-200)' }}>
            <Table.Tr>
              <Table.Th style={{ width: '40%', backgroundColor: HEADER_BG, ...HEADER_TRUNCATE }}>
                Endpoint
              </Table.Th>
              <Table.Th style={{ textAlign: 'center', backgroundColor: HEADER_BG, ...HEADER_TRUNCATE }}>
                Access Level
              </Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filteredEndpoints.map((ep, i) => (
              <PermissionRow
                key={ep}
                endpoint={ep}
                value={internal[ep] || ''}
                displayName={displayNames[ep]}
                disabled={disabled}
                even={i % 2 === 0}
                modified={(internal[ep] || '') !== (initialValueRef.current[ep] || '')}
                lockedFlags={lockedFlags?.[ep]}
                allowedFlags={allowedFlags?.[ep]}
                onLevelChange={handleLevelChange}
              />
            ))}
          </Table.Tbody>
        </Table>
        {filteredEndpoints.length === 0 && (
          <Text size="sm" c="dimmed" ta="center" mt="sm">No endpoints match &quot;{search}&quot;</Text>
        )}
      </Box>
    </Box>
  );
}
