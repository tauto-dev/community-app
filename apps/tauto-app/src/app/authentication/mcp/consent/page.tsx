import type { Metadata } from 'next';
import { Text, Title } from '@mantine/core';
import CenteredContainer from '@/components/ui/layout/CenteredContainer';
import { McpConsentForm } from '@/components/features/mcp/McpConsentForm';
import { requireAuth } from '@/lib/auth/validation';
import { mcpApi } from '@/lib/api/mcp.api';
import { tokenApi } from '@/lib/api/token.api';

export const metadata: Metadata = {
  title: 'Connect an MCP client',
  robots: { index: false, follow: false },
};

/**
 * Consent screen for an MCP client login (Claude Code, Cursor, ...).
 * The Root API's /authorize sends the browser here with ?request=<id>.
 */
export default async function McpConsentPage({
  searchParams,
}: {
  searchParams: Promise<{ request?: string }>;
}) {
  await requireAuth();
  const { request: requestId } = await searchParams;

  const [request, namespaces] = requestId
    ? await Promise.all([
        mcpApi.getConsentRequest(requestId).catch(() => null),
        tokenApi.getNamespaces().then((r) => r.namespaces).catch(() => []),
      ])
    : [null, []];

  return (
    // Wide container: the permission table doesn't fit the default auth width.
    <CenteredContainer logoRedirectionPath="/core" width="2xl">
      {request && requestId ? (
        <McpConsentForm requestId={requestId} request={request} namespaces={namespaces} />
      ) : (
        <div>
          <Title order={3}>Login request expired</Title>
          <Text size="sm" c="dimmed" mt={4}>
            This MCP login link is no longer valid. Start the connection again from your MCP client.
          </Text>
        </div>
      )}
    </CenteredContainer>
  );
}
