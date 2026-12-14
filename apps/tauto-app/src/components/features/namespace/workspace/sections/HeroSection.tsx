'use client';

import { Badge, Divider, Group, Stack, Text } from '@mantine/core';
import type { IconType } from 'react-icons';
import {
  HiOutlineCheckCircle,
  HiOutlineCog,
  HiOutlineLockClosed,
  HiOutlineMinusCircle,
  HiOutlineServer,
  HiOutlineShieldCheck,
} from 'react-icons/hi';
import { PageBanner } from '@/components/ui/layout';
import type { WorkspaceCapabilities } from '@/types';

interface HeroSectionProps {
  /** The workspace display name, or its slug. */
  displayName: string;
  capabilities: WorkspaceCapabilities;
  /** Role names the signed-in user holds in this namespace. */
  myRoles: string[];
  /** Optimistic-aware SSO state, shared with the Identity & Infra section. */
  ssoEnabled: boolean;
  twoFactorRequired: boolean;
  /** Optimistic-aware cluster state, shared with the Identity & Infra section. */
  isCustomCluster: boolean;
}

interface PosturePill {
  key: string;
  icon: IconType;
  label: string;
  on: boolean;
}

/**
 * Status pill for the banner strip.
 *
 * State is carried by icon and label as well as colour — an operator has to be
 * able to read "SSO enabled" off a greyscale screenshot or a screen reader, so
 * colour reinforces the signal here rather than being it.
 */
function PostureItem({ icon: Icon, label, on }: Omit<PosturePill, 'key'>) {
  const color = on ? 'var(--color-status-success)' : 'var(--text-secondary)';
  const StateIcon = on ? HiOutlineCheckCircle : HiOutlineMinusCircle;
  return (
    <Group gap={6} wrap="nowrap">
      <Icon size={15} style={{ flexShrink: 0, color }} aria-hidden />
      <StateIcon size={13} style={{ flexShrink: 0, color }} aria-hidden />
      <Text size="xs" fw={500} style={{ color }}>
        {label}
      </Text>
    </Group>
  );
}

export function HeroSection({
  displayName,
  capabilities,
  myRoles,
  ssoEnabled,
  twoFactorRequired,
  isCustomCluster,
}: HeroSectionProps) {
  // Only surface state the caller may actually read — a default-looking pill for
  // a resource you cannot see would present a guess as fact.
  const pills: PosturePill[] = [];
  if (capabilities.sso.read.allowed) {
    pills.push({
      key: 'sso',
      icon: HiOutlineShieldCheck,
      label: ssoEnabled ? 'SSO enabled' : 'SSO disabled',
      on: ssoEnabled,
    });
  }
  if (capabilities.security.read.allowed) {
    pills.push({
      key: '2fa',
      icon: HiOutlineLockClosed,
      label: twoFactorRequired ? '2FA enforced' : '2FA optional',
      on: twoFactorRequired,
    });
  }
  if (capabilities.kubernetes.read.allowed) {
    pills.push({
      key: 'cluster',
      icon: HiOutlineServer,
      label: isCustomCluster ? 'Runs on: external runners' : 'Runs on: managed cluster',
      on: isCustomCluster,
    });
  }

  return (
    <PageBanner
      id="section-hero"
      iconColor="blue"
      icon={<HiOutlineCog size={26} />}
      title="Workspace Command Center"
      subtitle={`Hybrid control and ops console for ${displayName}`}
      breadcrumbs={[{ label: 'Workspaces' }, { label: displayName }]}
      actions={
        <Stack gap={4} align="flex-end">
          <Text size="xs" c="dimmed" tt="uppercase" fw={600} className="tracking-wider">
            Your access
          </Text>
          {myRoles.length > 0 ? (
            <Group gap="xs" justify="flex-end">
              {myRoles.map((role) => (
                <Badge key={role} variant="light" color="violet" size="sm">
                  {role}
                </Badge>
              ))}
            </Group>
          ) : (
            <Text size="sm" c="dimmed">
              No roles assigned
            </Text>
          )}
        </Stack>
      }
    >
      {pills.length > 0 && (
        <>
          <Divider />
          <Group gap="lg" wrap="wrap" aria-label="Workspace posture">
            {pills.map(({ key, ...pill }) => (
              <PostureItem key={key} {...pill} />
            ))}
          </Group>
        </>
      )}
    </PageBanner>
  );
}
