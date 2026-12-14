import type { ActionConfig } from '@/types';
import type { TableEntity } from '@/types/table.types';

/** `currentUsername` comes from the users page, which sets it only in community. */
export interface ResetLinkConfig {
  currentUsername?: string;
}

/**
 * "Generate reset link" for a members row. Needs the root user id (null when the
 * member has no account link) and never the viewer's own row: the API refuses it.
 */
export function resetLinkAction(item: TableEntity, config: ResetLinkConfig): ActionConfig | null {
  const userId = item.user_id;
  if (typeof userId !== 'number' || !item.name) return null;
  if (item.name === config.currentUsername) return null;
  return { type: 'reset-link', userId, userName: item.name };
}

/** "Copy link" for an invitation row; the API sends `invite_url` only while the invite still works. */
export function copyLinkAction(item: object): ActionConfig | null {
  const url = (item as { invite_url?: unknown }).invite_url;
  return typeof url === 'string' && url ? { type: 'copy-link', url } : null;
}
