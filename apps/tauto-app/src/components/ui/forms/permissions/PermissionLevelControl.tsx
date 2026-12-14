"use client";
import { useRef } from 'react';
import { Tooltip } from '@mantine/core';
import { Level, LEVEL_META, LEVEL_ORDER } from './types';

interface PermissionLevelControlProps {
  endpoint: string;
  displayLabel: string;
  value: Level;
  /** Lowest selectable level (role floor) — segments below this are locked. */
  floor?: Level;
  /** Highest selectable level (delegation ceiling) — segments above this aren't granted. */
  ceiling?: Level;
  onChange: (endpoint: string, level: Level) => void;
}

// Accessible radiogroup — access level is a single ordinal choice (see
// LEVEL_ORDER), not independent booleans, so radio semantics (one checked
// segment, arrow-key roving tabindex) are the correct a11y pattern, not
// four separate toggle buttons.
export default function PermissionLevelControl({
  endpoint,
  displayLabel,
  value,
  floor = 'none',
  ceiling = 'full',
  onChange,
}: PermissionLevelControlProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const floorIdx = LEVEL_ORDER.indexOf(floor);
  const ceilingIdx = LEVEL_ORDER.indexOf(ceiling);
  const valueIdx = LEVEL_ORDER.indexOf(value);

  const isSegmentDisabled = (idx: number) => idx < floorIdx || idx > ceilingIdx;

  const focusSegment = (idx: number) => {
    const btn = groupRef.current?.querySelector<HTMLButtonElement>(`[data-idx="${idx}"]`);
    btn?.focus();
  };

  const selectSegment = (idx: number) => {
    if (isSegmentDisabled(idx)) return;
    const level = LEVEL_ORDER[idx];
    if (level) onChange(endpoint, level);
  };

  const handleKeyDown = (idx: number) => (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      for (let next = idx + 1; next < LEVEL_ORDER.length; next++) {
        if (!isSegmentDisabled(next)) { selectSegment(next); focusSegment(next); break; }
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      for (let next = idx - 1; next >= 0; next--) {
        if (!isSegmentDisabled(next)) { selectSegment(next); focusSegment(next); break; }
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectSegment(idx);
    }
  };

  return (
    // Last-resort fallback, and deliberately scoped to this control rather
    // than the table. The abbreviated labels below handle narrow VIEWPORTS,
    // but `sm:` is a viewport query — a narrow CONTAINER on a wide screen
    // (a slim modal, a detail-page value column) still gets full-width
    // words. This keeps that case scrollable instead of clipped, and
    // because the div sits below the header in the tree rather than above
    // it, it cannot become the sticky header's scroll container the way an
    // overflow on the table wrapper would.
    <div className="max-w-full overflow-x-auto">
      <div
        ref={groupRef}
        role="radiogroup"
        aria-label={`Access level for ${displayLabel}`}
        className="inline-flex divide-x divide-line rounded-md border border-line shadow-sm overflow-hidden"
      >
        {LEVEL_ORDER.map((level, idx) => {
          const meta = LEVEL_META[level];
          const isDisabled = isSegmentDisabled(idx);
          // Exactly one segment is ever "checked" (radio semantics, for a11y
          // and keyboard focus) — but access is cumulative, so every rung AT
          // OR BELOW the checked one stays visually lit too: selecting
          // "Delete" must still show Read and Write as granted, not just
          // Delete, or it reads as if picking a higher tier drops the lower
          // ones. Index 0 is `none`, the absence tier — never "granted".
          const isChecked = idx === valueIdx;
          const isGranted = idx > 0 && idx <= valueIdx;
          const reason = idx < floorIdx
            ? `${meta.label} — below role floor, required minimum is ${LEVEL_META[floor].label}`
            : idx > ceilingIdx
              ? `${meta.label} — not granted by your roles`
              : meta.label;

          return (
            <Tooltip key={level} label={reason} withArrow openDelay={300}>
              <button
                type="button"
                data-idx={idx}
                role="radio"
                aria-checked={isChecked}
                // Just the level — the radiogroup's own aria-label already
                // names the endpoint, so repeating it here made every option
                // announce as "hosts: Read" inside "Access level for hosts".
                aria-label={meta.label}
                disabled={isDisabled}
                tabIndex={isChecked ? 0 : -1}
                onClick={() => selectSegment(idx)}
                onKeyDown={handleKeyDown(idx)}
                className="relative inline-flex h-9 items-center justify-center whitespace-nowrap px-1.5 sm:px-3 text-xs font-semibold select-none outline-none transition-[transform,opacity] duration-150 ease-out hover:opacity-85 active:scale-95 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--bg-surface)] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
                style={{
                  backgroundColor: isGranted ? meta.bg : 'var(--bg-surface)',
                  color: isGranted ? meta.fg : 'var(--text-secondary)',
                  // "None" selected uses a pale fill (same family as its
                  // unselected siblings) — a visible border is the only thing
                  // that reliably distinguishes "selected: none" from "just
                  // an unselected white segment" at that low a contrast.
                  boxShadow: isChecked && level === 'none' ? 'inset 0 0 0 1.5px var(--border-strong)' : 'none',
                }}
              >
                {/* Letters below `sm`, words above — four spelled-out
                    segments don't fit a phone-width column. Both spellings
                    stay in the DOM and `aria-label` carries the accessible
                    name, so the abbreviation never reaches a screen reader
                    and nothing depends on which one is visible. */}
                <span className="sm:hidden" aria-hidden="true">{meta.abbr}</span>
                <span className="hidden sm:inline" aria-hidden="true">{meta.shortLabel}</span>
              </button>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}
