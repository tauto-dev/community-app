'use client';

import { useMemo } from 'react';
import { ActionIcon, Group, Menu, SegmentedControl } from '@mantine/core';
import { DatePickerInput, DatesProvider } from '@mantine/dates';
import { HiOutlineCalendar, HiOutlineChevronDown, HiOutlineCheckCircle } from 'react-icons/hi';
import { getDatePresets, formatDateForApi } from './utils';

export type Granularity = 'daily' | 'weekly' | 'monthly';

/** Mantine 8+ date components emit/accept `YYYY-MM-DD` strings rather than Date objects. */
type DateStringRange = [string | null, string | null];

const toStringRange = (value: [Date | null, Date | null]): DateStringRange => [
  value[0] ? formatDateForApi(value[0]) : null,
  value[1] ? formatDateForApi(value[1]) : null,
];

const toDateRange = (value: DateStringRange): [Date | null, Date | null] => [
  value[0] ? new Date(value[0]) : null,
  value[1] ? new Date(value[1]) : null,
];

interface MetricsRangeControlsProps {
  value: [Date | null, Date | null];
  onChange: (value: [Date | null, Date | null], presetLabel?: string) => void;
  activePreset: string | null;
  /** When provided, renders a Daily/Weekly/Monthly segmented control. */
  granularity?: Granularity;
  onGranularityChange?: (granularity: Granularity) => void;
  size?: 'xs' | 'sm';
}

/**
 * Shared date-range + preset-menu (+ optional granularity) control used by the
 * statistics and workspace metrics/insights sections. Extracted to avoid the
 * duplicated picker UI that previously lived in RunStatusChart and MetricsSection.
 */
export function MetricsRangeControls({
  value,
  onChange,
  activePreset,
  granularity,
  onGranularityChange,
  size = 'xs',
}: MetricsRangeControlsProps) {
  const datePresets = useMemo(() => getDatePresets(), []);

  // maxDate only constrains an unopened calendar popover — it's never part
  // of the SSR'd visible text, so there's no real hydration mismatch to
  // avoid, and computing it once per mount is cheap.
  const maxDate = useMemo(() => formatDateForApi(new Date()), []);

  return (
    <Group gap="xs" align="flex-end">
      {granularity && onGranularityChange && (
        <SegmentedControl
          size={size}
          value={granularity}
          onChange={(v) => onGranularityChange(v as Granularity)}
          data={[
            { label: 'Daily', value: 'daily' },
            { label: 'Weekly', value: 'weekly' },
            { label: 'Monthly', value: 'monthly' },
          ]}
        />
      )}

      <DatesProvider settings={{ consistentWeeks: true }}>
        <DatePickerInput
          type="range"
          size={size}
          placeholder="Select date range"
          leftSection={<HiOutlineCalendar size={16} />}
          value={toStringRange(value)}
          onChange={(v) => onChange(toDateRange(v as DateStringRange))}
          maxDate={maxDate}
          allowSingleDateInRange
          clearable
          classNames={{ input: 'min-w-[240px]' }}
        />
      </DatesProvider>

      <Menu shadow="md" width={180} position="bottom-end" withArrow>
        <Menu.Target>
          <ActionIcon
            variant={activePreset ? 'filled' : 'light'}
            color="violet"
            size="md"
            radius="md"
            aria-label="Date presets"
            className="transition-colors duration-200"
          >
            <HiOutlineChevronDown size={16} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>Quick ranges</Menu.Label>
          {datePresets.map((preset) => {
            const isActive = activePreset === preset.label;
            return (
              <Menu.Item
                key={preset.label}
                onClick={() => onChange(preset.value, preset.label)}
                className={
                  isActive
                    ? '!bg-brand-100 dark:!bg-brand-900/40 !text-brand-700 dark:!text-brand-300 font-semibold'
                    : ''
                }
                rightSection={
                  isActive ? (
                    <HiOutlineCheckCircle size={14} className="text-brand-600 dark:text-brand-400" />
                  ) : null
                }
              >
                {preset.label}
              </Menu.Item>
            );
          })}
        </Menu.Dropdown>
      </Menu>
    </Group>
  );
}
