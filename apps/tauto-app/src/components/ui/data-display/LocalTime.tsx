'use client';

import { useSyncExternalStore } from 'react';
import { parseUTCDate } from '@/lib/utils/helpers';

const noSubscription = () => () => {};

interface LocalTimeProps {
  /** ISO timestamp; one without an offset is UTC. */
  value: string | number;
  options?: Intl.DateTimeFormatOptions;
  /** Default: the reader's own. */
  locale?: string;
}

/**
 * A timestamp in the reader's locale and time zone. The server knows neither, so
 * formatting during render makes the HTML differ from the first client render
 * (React error 418): render UTC until hydrated, then local.
 */
export function LocalTime({ value, options, locale }: LocalTimeProps) {
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const date = typeof value === 'number' ? new Date(value) : parseUTCDate(value);
  return <>{hydrated ? date.toLocaleString(locale, options) : date.toLocaleString('en-GB', { timeZone: 'UTC', ...options })}</>;
}
