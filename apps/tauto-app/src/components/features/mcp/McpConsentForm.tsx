'use client';

import { useActionState, useMemo } from 'react';
import { Alert, Button, Group, Select, Stack, Text, Title } from '@mantine/core';
import { HiOutlineExclamationCircle, HiOutlineShieldCheck } from 'react-icons/hi';
import PermissionMatrix from '@/components/ui/forms/PermissionMatrix';
import { initialFormState } from '@/types/api.types';
import type { NamespaceOption } from '@/types/api-token.types';
import type { McpConsentRequest } from '@/types/mcp.types';
import { decideMcpConsentAction } from '@/server/actions/mcp-consent.actions';
import { PERMISSION_DISPLAY_NAMES, permissionsMapToGranular } from '@/components/features/api-tokens/constants';
import { useTokenPermissions } from '@/components/features/api-tokens/useTokenPermissions';

interface McpConsentFormProps {
  requestId: string;
  request: McpConsentRequest;
  namespaces: NamespaceOption[];
}

/**
 * Consent for an MCP client login: one namespace, then the same permission
 * matrix as API token creation (only your resources, levels above your role
 * greyed out).
 */
export function McpConsentForm({ requestId, request, namespaces }: McpConsentFormProps) {
  const [state, formAction, isPending] = useActionState(decideMcpConsentAction, initialFormState);
  const { allowedFlags, isLoading, loadError, permissions, selectedNamespace, selectNamespace, setPermissions, visiblePermissions } =
    useTokenPermissions();
  const granular = useMemo(() => permissionsMapToGranular(permissions), [permissions]);
  const canApprove = !!selectedNamespace && Object.keys(granular).length > 0;

  return (
    // No inner card: CenteredContainer is already the card (nested cards read as clutter).
    <form action={formAction}>
      <input type="hidden" name="request_id" value={requestId} />
      <input type="hidden" name="namespace_id" value={selectedNamespace ?? ''} />
      <input type="hidden" name="permissions" value={JSON.stringify(granular)} />

      <Stack gap="lg">
        <div>
          <Title order={3}>Connect {request.client_name} to Tauto</Title>
          <Text size="sm" c="dimmed" mt={4}>
            {request.client_name} is asking to act on your behalf through MCP. When you approve, you
            return to <Text span fw={600}>{request.redirect_host}</Text>.
          </Text>
          <Alert color="yellow" variant="light" mt="sm" icon={<HiOutlineExclamationCircle size={16} />}>
            Tauto has not verified this app: anyone can register a client under any name. Approve
            only if you started this connection yourself and you trust{' '}
            <Text span fw={600}>{request.redirect_host}</Text>.
          </Alert>
        </div>

        <Select
          label="Namespace"
          description="The connection works in this namespace only."
          placeholder="Choose a namespace"
          data={namespaces.map((ns) => ({ value: ns.id.toString(), label: ns.name }))}
          value={selectedNamespace}
          onChange={selectNamespace}
          disabled={isPending || isLoading}
          className="sm:max-w-sm"
        />

        {!selectedNamespace ? (
          <div className="flex items-center gap-3 rounded-lg border border-dashed border-line px-4 py-5 text-sm text-content-secondary">
            <HiOutlineShieldCheck size={18} aria-hidden className="shrink-0 text-content-muted" />
            Choose a namespace to see what you can let the assistant do there.
          </div>
        ) : isLoading ? (
          <div aria-busy="true" className="h-40 animate-pulse rounded-lg bg-surface-2" />
        ) : loadError ? (
          <Alert color="red" variant="light" icon={<HiOutlineExclamationCircle size={16} />}>
            {loadError}
          </Alert>
        ) : (
          <Stack gap="xs">
            <Text size="sm" c="dimmed">
              Only resources your role covers are listed; levels above your role are greyed out. The
              assistant&apos;s tools use Playbooks, Runs, Projects, Inventories and Hosts.
            </Text>
            <PermissionMatrix
              endpoints={visiblePermissions}
              value={permissions}
              onChange={setPermissions}
              disabled={isPending}
              displayNames={PERMISSION_DISPLAY_NAMES}
              allowedFlags={allowedFlags}
            />
          </Stack>
        )}

        {state.error && (
          <Alert color="red" variant="light" icon={<HiOutlineExclamationCircle size={16} />}>
            {state.error}
          </Alert>
        )}

        <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <Text size="xs" c="dimmed">
            {canApprove
              ? 'You can change this anytime from Account → API Tokens → Edit access.'
              : 'Choose a namespace and at least one permission to approve.'}
          </Text>
          <Group gap="xs" justify="flex-end" wrap="nowrap">
            <Button type="submit" name="decision" value="deny" variant="default" disabled={isPending}>
              Deny
            </Button>
            <Button type="submit" name="decision" value="approve" loading={isPending} disabled={!canApprove}>
              Approve
            </Button>
          </Group>
        </div>
      </Stack>
    </form>
  );
}
