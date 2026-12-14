/**
 * MCP server actions: consent (approve/deny an MCP client login) and
 * "Edit access" on an existing MCP connection (a regular token update).
 */

'use server';

import { redirect } from 'next/navigation';
import { revalidateTag } from '@/lib/cache/revalidate';
import type { FormState } from '@/types/api.types';
import type { GranularPermissions } from '@/types/api-token.types';
import type { McpGrant } from '@/types/mcp.types';
import { mcpApi } from '@/lib/api/mcp.api';
import { tokenApi } from '@/lib/api/token.api';
import { getSession } from '@/lib/auth/session';
import { granularToPermissionsMap } from '@/components/features/api-tokens/constants';

function parsePermissions(raw: FormDataEntryValue | null): GranularPermissions {
  try {
    const parsed: unknown = JSON.parse(String(raw ?? '{}'));
    return parsed && typeof parsed === 'object' ? (parsed as GranularPermissions) : {};
  } catch {
    return {};
  }
}

const message = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export async function decideMcpConsentAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const session = await getSession();
  if (!session.isAuthenticated) {
    return { success: false, error: 'Not authenticated' };
  }

  const requestId = String(formData.get('request_id') ?? '');
  const approve = formData.get('decision') === 'approve';

  let redirectUrl: string;
  try {
    // The API caps the permissions by the user's role in that namespace.
    const decision = approve
      ? {
          approve,
          namespace_id: Number(formData.get('namespace_id')) || null,
          permissions: parsePermissions(formData.get('permissions')),
        }
      : { approve };
    const result = await mcpApi.decide(requestId, decision);
    redirectUrl = result.redirect_url;
  } catch (error) {
    return { success: false, error: message(error, 'Could not complete the MCP login.') };
  }

  // Outside the try: redirect() throws NEXT_REDIRECT, which must not be caught.
  redirect(redirectUrl);
}

export async function getMcpGrantAction(
  tokenId: number
): Promise<{ grant?: McpGrant; error?: string }> {
  const session = await getSession();
  if (!session.isAuthenticated) return { error: 'Not authenticated' };
  try {
    const { data: token } = await tokenApi.get(tokenId);
    const { permissions: allowed } = await tokenApi.getPermissions(token.namespace_id);
    return {
      grant: {
        name: token.name,
        namespaceName: token.namespace_name ?? null,
        permissions: granularToPermissionsMap(token.permissions),
        allowedFlags: granularToPermissionsMap(allowed),
      },
    };
  } catch (error) {
    return { error: message(error, 'Could not load this connection.') };
  }
}

export async function updateMcpGrantAction(
  tokenId: number,
  permissions: GranularPermissions
): Promise<{ success: boolean; error?: string }> {
  const session = await getSession();
  if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };
  try {
    await tokenApi.update(tokenId, { permissions });
    revalidateTag('tokens');
    return { success: true };
  } catch (error) {
    return { success: false, error: message(error, 'Could not save access.') };
  }
}
