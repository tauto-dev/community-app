'use client';

/**
 * SessionStatusSection
 *
 * Displays the current user's session state:
 * - App session: JWT expiry and time remaining
 * - SSO sessions: one card per namespace where SSO is enforced, showing
 *   whether the verification is active and when it expires.
 */

import { LocalTime } from '@/components/ui/data-display/LocalTime';
import {
  Badge,
  Divider,
  Group,
  Paper,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import {
  HiOutlineShieldCheck,
  HiOutlineLockClosed,
  HiOutlineClock,
  HiOutlineExclamationCircle,
  HiOutlineRefresh,
} from 'react-icons/hi';
import type { AppSessionInfo, NamespaceSSOSession } from '@/server/actions/session-status.actions';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatRemaining(expiresAt: number | string): string {
  const ms = typeof expiresAt === 'number' ? expiresAt - Date.now() : new Date(expiresAt).getTime() - Date.now();
  if (ms <= 0) return 'Expired';
  const totalMins = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remH = hours % 24;
    return remH > 0 ? `${days}d ${remH}h` : `${days}d`;
  }
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function formatExpiry(expiresAt: number | string) {
  return (
    <LocalTime value={expiresAt} options={{ month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }} />
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Expiry / remaining / auto-refresh-window figures for the app session. */
function appSessionView(session: AppSessionInfo, refreshBufferMinutes: number) {
  const { expiresAt } = session;
  const refreshBufferMs = refreshBufferMinutes * 60_000;
  const msUntilExpiry = expiresAt ? expiresAt - Date.now() : null;
  const msUntilRefresh = msUntilExpiry !== null ? msUntilExpiry - refreshBufferMs : null;

  return {
    remaining: expiresAt ? formatRemaining(expiresAt) : null,
    expiry: expiresAt ? formatExpiry(expiresAt) : null,
    isExpired: expiresAt ? expiresAt < Date.now() : false,
    isInRefreshWindow:
      msUntilExpiry !== null && msUntilExpiry > 0 && msUntilExpiry < refreshBufferMs,
    timeUntilRefresh:
      msUntilRefresh !== null && msUntilRefresh > 0
        ? formatRemaining(Date.now() + msUntilRefresh)
        : null,
  };
}

function AppSessionCard({ session, refreshBufferMinutes }: { session: AppSessionInfo; refreshBufferMinutes: number }) {
  const { remaining, expiry, isExpired, isInRefreshWindow, timeUntilRefresh } = appSessionView(
    session,
    refreshBufferMinutes,
  );

  return (
    <Paper withBorder radius="md" p="md">
      <Group justify="space-between" wrap="nowrap" align="flex-start">
        <Group gap="sm" align="flex-start">
          <ThemeIcon variant="light" color={isExpired ? 'red' : 'teal'} size="md" radius="md" mt={2}>
            <HiOutlineShieldCheck size={16} />
          </ThemeIcon>
          <div>
            <Text fw={600} size="sm">App session</Text>
            <Text size="xs" c="dimmed">JWT token — controls all API access</Text>
            {expiry && (
              <Group gap={4} mt={4}>
                <HiOutlineClock size={12} color="var(--mantine-color-dimmed)" />
                <Text size="xs" c="dimmed">Expires {expiry}</Text>
              </Group>
            )}
            {!isExpired && (
              <Group gap={4} mt={4}>
                <HiOutlineRefresh size={12} color="var(--mantine-color-dimmed)" />
                {isInRefreshWindow ? (
                  <Text size="xs" c="dimmed">Auto-refresh imminent — will refresh on your next request</Text>
                ) : (
                  <Text size="xs" c="dimmed">
                    Auto-refreshes {refreshBufferMinutes}m before expiry
                    {timeUntilRefresh ? ` (in ~${timeUntilRefresh})` : ''}
                  </Text>
                )}
              </Group>
            )}
          </div>
        </Group>
        <Stack gap={4} align="flex-end" style={{ flexShrink: 0 }}>
          {isExpired ? (
            <Badge size="sm" variant="light" color="red" radius="sm">Expired</Badge>
          ) : (
            <Badge size="sm" variant="light" color="teal" radius="sm">Active</Badge>
          )}
          {remaining && !isExpired && (
            <Text size="xs" c="dimmed" ff="monospace">{remaining} remaining</Text>
          )}
        </Stack>
      </Group>
    </Paper>
  );
}

function SSOSessionCard({ sso }: { sso: NamespaceSSOSession }) {
  const hasExpiry = !!sso.expires_at;
  const remaining = hasExpiry ? formatRemaining(sso.expires_at!) : null;
  const expiry = hasExpiry ? formatExpiry(sso.expires_at!) : null;
  const isExpired = hasExpiry ? new Date(sso.expires_at!).getTime() < Date.now() : false;
  const verified = sso.sso_verified && !isExpired;

  return (
    <Paper
      withBorder
      radius="md"
      p="md"
      style={verified ? undefined : { borderColor: 'var(--mantine-color-orange-3)' }}
    >
      <Group justify="space-between" wrap="nowrap" align="flex-start">
        <Group gap="sm" align="flex-start">
          <ThemeIcon variant="light" color={verified ? 'violet' : 'orange'} size="md" radius="md" mt={2}>
            {verified ? <HiOutlineLockClosed size={16} /> : <HiOutlineExclamationCircle size={16} />}
          </ThemeIcon>
          <div>
            <Group gap="xs">
              <Text fw={600} size="sm">SSO</Text>
              <Text
                size="xs"
                ff="monospace"
                style={{
                  padding: '1px 6px',
                  borderRadius: 4,
                  background: 'var(--bg-accent-subtle)',
                  color: 'var(--text-brand)',
                  border: '1px solid var(--border-accent-subtle)',
                }}
              >
                {sso.namespace}
              </Text>
            </Group>
            <Text size="xs" c="dimmed" mt={2}>Namespace-scoped identity provider session</Text>
            {expiry && (
              <Group gap={4} mt={4}>
                <HiOutlineClock size={12} color="var(--mantine-color-dimmed)" />
                <Text size="xs" c="dimmed">{verified ? 'Expires' : 'Expired'} {expiry}</Text>
              </Group>
            )}
            {!hasExpiry && !verified && (
              <Text size="xs" c="orange" mt={4}>Re-authentication required</Text>
            )}
          </div>
        </Group>
        <Stack gap={4} align="flex-end" style={{ flexShrink: 0 }}>
          {verified ? (
            <Badge size="sm" variant="light" color="violet" radius="sm">Verified</Badge>
          ) : (
            <Badge size="sm" variant="light" color="orange" radius="sm">Expired</Badge>
          )}
          {remaining && verified && (
            <Text size="xs" c="dimmed" ff="monospace">{remaining} remaining</Text>
          )}
        </Stack>
      </Group>
    </Paper>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface SessionStatusSectionProps {
  app: AppSessionInfo;
  ssoSessions: NamespaceSSOSession[];
  refreshBufferMinutes: number;
}

export default function SessionStatusSection({ app, ssoSessions, refreshBufferMinutes }: SessionStatusSectionProps) {
  return (
    <Stack gap="md">
      <AppSessionCard session={app} refreshBufferMinutes={refreshBufferMinutes} />

      {ssoSessions.length > 0 && (
        <>
          <Divider
            label={
              <Group gap="xs">
                <HiOutlineLockClosed size={12} />
                <Text size="xs" c="dimmed">
                  SSO sessions ({ssoSessions.length} namespace{ssoSessions.length > 1 ? 's' : ''})
                </Text>
              </Group>
            }
            labelPosition="left"
          />
          {ssoSessions.map((sso) => (
            <SSOSessionCard key={sso.namespace} sso={sso} />
          ))}
        </>
      )}

      {ssoSessions.length === 0 && (
        <Text size="xs" c="dimmed">No SSO-enforced namespaces in your account.</Text>
      )}
    </Stack>
  );
}
