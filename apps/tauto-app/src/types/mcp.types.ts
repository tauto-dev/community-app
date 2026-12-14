/**
 * MCP types: consent screen for an MCP client login, and "Edit access"
 */

import type { components } from '@/types/generated/root';
import type { PermissionsMap } from '@/components/ui/forms/permissions/types';

type Root = components['schemas'];

/** A pending MCP client login, as shown on the consent page. */
export type McpConsentRequest = Root['McpConsentRequestOut'];

/** The user's answer: deny, or approve one namespace with permissions. */
export type McpConsentDecision = Root['McpConsentDecision'];

/** Where the browser goes next (back to the MCP client). */
export type McpConsentRedirect = Root['McpConsentRedirect'];

/** An MCP connection as "Edit access" needs it: current flags and the role ceiling. */
export interface McpGrant {
  name: string;
  namespaceName: string | null;
  permissions: PermissionsMap;
  allowedFlags: PermissionsMap;
}
