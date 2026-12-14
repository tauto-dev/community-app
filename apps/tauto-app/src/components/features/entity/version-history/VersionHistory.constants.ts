import type { BadgeProps } from '@mantine/core';

export const VERSIONED_ENTITY_GROUPS = new Set([
  'connected-networks',
  'credentials',
  'hosts',
  'inventories',
  'plays',
  'projects',
  'roles',
]);

export const VERSION_HISTORY_SKIP_KEYS = ['id', 'createdAt', 'createdBy', 'updatedAt', 'updatedBy'] as const;

export const VERSION_HISTORY_PREVIEW_FIELDS_LIMIT = 6;
export const VERSION_HISTORY_CHANGED_FIELDS_LIMIT = 8;
export const VERSION_HISTORY_TIMELINE_MAX_HEIGHT = 400;
export const VERSION_HISTORY_UNDO_AUTOCLOSE_MS = 15000;
export const VERSION_HISTORY_REDIRECT_MESSAGE = 'Your session has expired. Reload the page to sign in again.';

export const VERSION_ACTION_META = {
  create: { color: 'green', label: 'Created' },
  update: { color: 'blue', label: 'Updated' },
  restore: { color: 'orange', label: 'Restored' },
} as const satisfies Record<string, { color: BadgeProps['color']; label: string }>;

export const VERSION_TIMESTAMP_FORMAT: Intl.DateTimeFormatOptions = {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
};
