/**
 * Column config for the API Token list table
 */

import {
  TokenNameCell,
  TokenLastCharsCell,
  NamespaceCell,
  PermissionsCell,
  ExpiresAtCell,
  LastUsedCell,
  StatusCell,
} from './TokenListCells';

export const COLUMNS = ['name', 'token_last_chars', 'namespace_name', 'permissions', 'expires_at', 'last_used_at', 'is_active'];
export const COLUMN_NAMES = ['Name', 'Token', 'Namespace', 'Permissions', 'Expires', 'Last Used', 'Status'];

/** Map column keys to cell components */
export const CELL_COMPONENTS: Record<string, React.ComponentType<any>> = {
  name: TokenNameCell,
  token_last_chars: TokenLastCharsCell,
  namespace_name: NamespaceCell,
  permissions: PermissionsCell,
  expires_at: ExpiresAtCell,
  last_used_at: LastUsedCell,
  is_active: StatusCell,
};
