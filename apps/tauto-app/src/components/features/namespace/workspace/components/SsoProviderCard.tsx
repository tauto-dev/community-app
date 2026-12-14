'use client';

import { ActionIcon, Badge, Box, Card, Group, Text, ThemeIcon, Tooltip } from '@mantine/core';
import Link from 'next/link';
import { HiOutlineClock, HiOutlineEye, HiOutlinePencil, HiOutlineRefresh, HiOutlineStatusOnline, HiOutlineTrash } from 'react-icons/hi';
import { MdOutlineFingerprint } from 'react-icons/md';
import { WorkspaceToggleButton } from './WorkspaceToggleButton';
import { SetupGuideButton } from '@/components/ui/setup-guide';
import type { SSOConnection } from '@/types';

type SsoAction = 'test' | 'sync' | 'toggle' | 'delete' | null;

interface SsoProviderCardProps {
  namespace: string;
  connection?: SSOConnection;
  /** Computed display value from parent (may be optimistic). Drives all visual state. */
  displayEnabled: boolean;
  ssoEndpoint: string;
  configureHref: string;
  canWriteSSO: boolean;
  writeDisabledReason?: string;
  /** Which action is currently in flight, if any — mutually exclusive by construction. */
  activeAction: SsoAction;
  onTest: () => void;
  onSync: () => void;
  onToggle: () => void;
  onDelete?: () => void;
  /** Token lifetime in seconds from the SSO provider (Keycloak access_token expires_in). */
  tokenLifetimeSeconds?: number | null;
}

/** Format seconds as a human-readable duration: "5m", "1h 30m", "24h". */
function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return remainMins > 0 ? `${hours}h ${remainMins}m` : `${hours}h`;
}

/** Icon + provider name + type label + state badge. */
function SsoCardHeader({
  connection,
  isEnabled,
}: {
  connection?: SSOConnection;
  isEnabled: boolean;
}) {
  const active = !!connection && isEnabled;

  return (
    <Group justify="space-between" align="flex-start" wrap="nowrap" mb="sm">
      <Group gap="sm" wrap="nowrap">
        <ThemeIcon
          size={34}
          radius="md"
          variant="light"
          color="violet"
          style={{
            background: active ? 'var(--color-brand-100)' : undefined,
            transition: 'background 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <MdOutlineFingerprint size={18} />
        </ThemeIcon>
        <Box style={{ minWidth: 0 }}>
          <Text fw={600} size="sm" truncate>
            {connection?.name ?? 'Identity Provider'}
          </Text>
          <Text size="xs" c="dimmed" truncate>
            {connection ? `${connection.provider_type.toUpperCase()} · SSO` : 'No provider configured'}
          </Text>
        </Box>
      </Group>

      {connection && (
        <Badge
          variant="dot"
          size="sm"
          color={isEnabled ? 'violet' : 'gray'}
          style={{ flexShrink: 0, transition: 'color 300ms ease' }}
        >
          {isEnabled ? 'Active' : 'Off'}
        </Badge>
      )}
    </Group>
  );
}

/** "Enforced" and "Roles · SSO" badges for a configured connection. */
function SsoFeatureBadges({
  connection,
  isEnabled,
}: {
  connection: SSOConnection;
  isEnabled: boolean;
}) {
  return (
    <Group gap={5} mb="xs">
      {connection.enforce_sso && (
        <Badge size="xs" variant="light" color="orange">Enforced</Badge>
      )}
      {connection.role_sync_mode !== 'none' && (
        <Tooltip
          label={
            isEnabled
              ? 'Roles are managed by your identity provider — manual role editing is disabled'
              : 'SSO must be active for role sync to apply'
          }
          withArrow
          multiline
          w={240}
        >
          <Badge size="xs" variant="light" color="violet" style={{ cursor: 'help' }}>
            Roles · SSO
          </Badge>
        </Tooltip>
      )}
    </Group>
  );
}

/** Token-refresh cadence line, shown only when the provider reported a lifetime. */
function SsoTokenLifetime({ seconds }: { seconds: number }) {
  const label = formatDuration(seconds);
  return (
    <Tooltip
      label={`Tauto silently re-authenticates with your identity provider every ${label}. If your Keycloak session is still active, this is transparent. Configure in Keycloak: Realm Settings → Tokens → Access Token Lifespan.`}
      withArrow
      multiline
      w={280}
      position="bottom"
    >
      <Group gap={5} mb="xs" style={{ cursor: 'help' }}>
        <HiOutlineClock size={12} style={{ color: 'var(--mantine-color-dimmed)', flexShrink: 0 }} />
        <Text size="xs" c="dimmed">
          Token refresh every{' '}
          <Text component="span" size="xs" fw={600} c="dimmed">{label}</Text>
          {' '}· from provider
        </Text>
      </Group>
    </Tooltip>
  );
}

/** Test / sync / view / configure / delete action row. */
function SsoCardActions({
  connection,
  canWriteSSO,
  writeDisabledReason,
  ssoEndpoint,
  configureHref,
  activeAction,
  onTest,
  onSync,
  onDelete,
}: {
  connection?: SSOConnection;
  canWriteSSO: boolean;
  writeDisabledReason?: string;
  ssoEndpoint: string;
  configureHref: string;
  activeAction: SsoAction;
  onTest: () => void;
  onSync: () => void;
  onDelete?: () => void;
}) {
  const readOnlyLabel = writeDisabledReason ?? 'Read-only';
  const syncLabel = canWriteSSO ? 'Pull config and roles from Keycloak and sync all users' : readOnlyLabel;
  const editLabel = canWriteSSO ? (connection ? 'Edit connection' : 'Create connection') : readOnlyLabel;

  return (
    <Group justify="flex-end" gap={4} className="ws-card-actions">
      <Tooltip label="Test connection">
        <ActionIcon
          variant="subtle"
          color="teal"
          className="ws-action-icon"
          onClick={onTest}
          disabled={!connection}
          loading={activeAction === 'test'}
          aria-label="Test SSO connection"
        >
          <HiOutlineStatusOnline size={16} />
        </ActionIcon>
      </Tooltip>
      <Tooltip label={syncLabel}>
        <ActionIcon
          variant="subtle"
          color="blue"
          className="ws-action-icon"
          onClick={onSync}
          disabled={!connection || !canWriteSSO}
          loading={activeAction === 'sync'}
          aria-label="Sync SSO users"
        >
          <HiOutlineRefresh size={16} />
        </ActionIcon>
      </Tooltip>
      <Tooltip label="View SSO settings">
        <ActionIcon
          component={Link}
          href={ssoEndpoint}
          variant="subtle"
          color="violet"
          className="ws-action-icon"
          aria-label="View SSO settings"
        >
          <HiOutlineEye size={16} />
        </ActionIcon>
      </Tooltip>
      <Tooltip label={editLabel}>
        <ActionIcon
          component={Link}
          href={configureHref}
          variant="subtle"
          color="violet"
          className="ws-action-icon"
          disabled={!canWriteSSO}
          aria-label="Configure SSO"
        >
          <HiOutlinePencil size={16} />
        </ActionIcon>
      </Tooltip>
      {connection && onDelete && (
        <Tooltip label={canWriteSSO ? 'Delete connection' : readOnlyLabel}>
          <ActionIcon
            variant="subtle"
            color="red"
            className="ws-action-icon"
            onClick={onDelete}
            loading={activeAction === 'delete'}
            disabled={!canWriteSSO}
            aria-label="Delete SSO connection"
          >
            <HiOutlineTrash size={16} />
          </ActionIcon>
        </Tooltip>
      )}
    </Group>
  );
}

export default function SsoProviderCard({
  namespace,
  connection,
  displayEnabled,
  ssoEndpoint,
  configureHref,
  canWriteSSO,
  writeDisabledReason,
  activeAction,
  onTest,
  onSync,
  onToggle,
  onDelete,
  tokenLifetimeSeconds,
}: SsoProviderCardProps) {
  // No local state — the parent owns the optimistic value and passes it as `displayEnabled`.
  const isEnabled = displayEnabled;
  const active = !!connection && isEnabled;

  return (
    <Card
      withBorder
      radius="md"
      p="md"
      className="ws-card flex h-full flex-col"
      style={{
        borderColor: active ? 'var(--color-brand-300)' : undefined,
        transition: 'border-color 300ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease',
      }}
    >
      <SsoCardHeader connection={connection} isEnabled={isEnabled} />

      {connection && (
        <WorkspaceToggleButton
          enabled={isEnabled}
          onToggle={onToggle}
          canWrite={canWriteSSO}
          writeDisabledReason={writeDisabledReason}
          loading={activeAction === 'toggle'}
          ariaLabel={isEnabled ? `Disable SSO: ${connection.name}` : `Enable SSO: ${connection.name}`}
          label={isEnabled ? 'SSO enabled' : 'SSO disabled'}
          enabledHint="Disable SSO — users fall back to password login"
          disabledHint="Enable SSO — users authenticate via this provider"
          tooltipWidth={230}
        />
      )}

      {!connection && (
        <SetupGuideButton
          guideId="sso"
          label="How to set up SSO"
          ctx={{ namespace, canWrite: canWriteSSO, writeDisabledReason }}
        />
      )}

      {connection && <SsoFeatureBadges connection={connection} isEnabled={isEnabled} />}

      {connection && tokenLifetimeSeconds != null && (
        <SsoTokenLifetime seconds={tokenLifetimeSeconds} />
      )}

      <SsoCardActions
        connection={connection}
        canWriteSSO={canWriteSSO}
        writeDisabledReason={writeDisabledReason}
        ssoEndpoint={ssoEndpoint}
        configureHref={configureHref}
        activeAction={activeAction}
        onTest={onTest}
        onSync={onSync}
        onDelete={onDelete}
      />
    </Card>
  );
}
