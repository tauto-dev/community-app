"use client";
import { Group, TextInput } from '@mantine/core';
import { HiOutlineSearch } from 'react-icons/hi';
import { Level, LEVEL_META } from './types';

interface PresetBarProps {
  onPreset: (flags: string) => void;
  search: string;
  setSearch: (v: string) => void;
  disabled?: boolean;
  /** How many rows a preset will actually touch (the filtered set). */
  scopeCount?: number;
}

// Presets reuse LEVEL_META directly — same colors AND same labels as the
// segmented control's own rungs, so "Delete" always means the same thing
// here as it does in the row control, never a separate ad hoc vocabulary.
const PRESETS: { flags: string; level: Level }[] = [
  { flags: 'r', level: 'read' },
  { flags: 'rw', level: 'read_write' },
  { flags: 'rwd', level: 'full' },
];

export default function PermissionPresetBar({ onPreset, search, setSearch, disabled, scopeCount }: PresetBarProps) {
  // A preset only touches the rows the filter leaves visible. Say so while
  // a filter is active — otherwise "Delete" looks like it hits everything,
  // which is exactly the ambiguity that makes a bulk grant dangerous.
  const scoped = search.length > 0 && scopeCount !== undefined;

  return (
    <Group justify="space-between" mb="sm" wrap="wrap">
      <Group gap={6} wrap="wrap">
        {PRESETS.map(preset => {
          const meta = LEVEL_META[preset.level];
          return (
            <button
              key={preset.flags}
              type="button"
              className="rounded-md border px-2 py-1 text-xs font-medium transition-opacity duration-150 hover:opacity-85 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ backgroundColor: meta.bg, color: meta.fg, borderColor: meta.bg }}
              onClick={() => onPreset(preset.flags)}
              disabled={disabled}
            >
              {meta.shortLabel}
            </button>
          );
        })}
        <button
          type="button"
          className="rounded-md border border-line px-2 py-1 text-xs font-medium text-content-secondary transition-colors duration-150 hover:bg-surface-2 disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={() => onPreset('')}
          disabled={disabled}
        >
          Clear
        </button>
        {scoped && (
          <span className="text-xs text-content-muted">
            applies to {scopeCount} matching {scopeCount === 1 ? 'endpoint' : 'endpoints'}
          </span>
        )}
      </Group>
      <TextInput
        size="xs"
        leftSection={<HiOutlineSearch size={14} />}
        placeholder="Search endpoints"
        value={search}
        onChange={(e) => setSearch(e.currentTarget.value)}
        w={220}
        disabled={disabled}
      />
    </Group>
  );
}
