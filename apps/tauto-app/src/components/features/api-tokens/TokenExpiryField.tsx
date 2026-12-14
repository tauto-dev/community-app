'use client';

import { useState } from 'react';
import dayjs from 'dayjs';
import { Switch, Text } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { HiOutlineCalendar, HiOutlineExclamation } from 'react-icons/hi';

/** The API accepts 1–365 days. */
const MAX_DAYS = 365;
const FORMAT = 'YYYY-MM-DD';

interface TokenExpiryFieldProps {
  /** Days from today, or '' for a token that never expires. */
  value: number | '';
  onChange: (days: number | '') => void;
  disabled?: boolean;
}

/**
 * Expiry as a real date (tomorrow → one year out), with "Never expires" as a
 * deliberate switch rather than an empty field. Turning the switch off brings
 * back the last chosen date.
 */
export function TokenExpiryField({ value, onChange, disabled }: TokenExpiryFieldProps) {
  // Remembered in the handlers (not during render) so "Never" off restores it.
  const [lastDays, setLastDays] = useState(value === '' ? 90 : value);

  const today = dayjs().startOf('day');
  const never = value === '';
  const date = today.add(never ? lastDays : value, 'day');

  return (
    <div role="group" aria-labelledby="token-expiry-label">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <Text id="token-expiry-label" size="sm" fw={500}>
          Expiration
        </Text>
        <Switch
          size="sm"
          label="Never expires"
          labelPosition="left"
          classNames={{ label: 'whitespace-nowrap' }}
          checked={never}
          onChange={(e) => onChange(e.currentTarget.checked ? '' : lastDays)}
          disabled={disabled}
        />
      </div>

      <DatePickerInput
        aria-labelledby="token-expiry-label"
        leftSection={<HiOutlineCalendar size={16} aria-hidden />}
        valueFormat="MMM D, YYYY"
        value={never ? null : date.format(FORMAT)}
        placeholder="No expiration date"
        onChange={(v) => {
          if (!v) return;
          const days = Math.max(1, dayjs(v).startOf('day').diff(today, 'day'));
          setLastDays(days);
          onChange(days);
        }}
        minDate={today.add(1, 'day').format(FORMAT)}
        maxDate={today.add(MAX_DAYS, 'day').format(FORMAT)}
        disabled={disabled || never}
      />

      {never ? (
        <p className="mt-2 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-content-primary dark:border-amber-800 dark:bg-amber-900/30">
          <HiOutlineExclamation
            size={16}
            aria-hidden
            className="mt-px shrink-0 text-amber-600 dark:text-amber-400"
          />
          <span>
            <span className="font-semibold">No expiry.</span> Stays valid until you revoke it — best
            kept for tokens you actively watch.
          </span>
        </p>
      ) : (
        <Text size="xs" c="dimmed" mt={6}>
          Valid for {value} day{value === 1 ? '' : 's'}, up to one year.
        </Text>
      )}
    </div>
  );
}
