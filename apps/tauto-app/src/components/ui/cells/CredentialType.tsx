'use client';

import { Badge, Text } from '@mantine/core';
import {
  HiOutlineServer,
  HiOutlineCode,
  HiOutlineWifi,
  HiOutlineLockClosed,
  HiOutlineGlobeAlt,
  HiOutlineCube,
  HiOutlineCloud,
  HiOutlineKey,
} from 'react-icons/hi';

type KnownType =
  | 'server'
  | 'git'
  | 'vault'
  | 'galaxy'
  | 'aws'
  | 'azure'
  | 'gcp'
  | 'vmware'
  | 'hashicorp_vault'
  | 'aws_secrets_manager'
  | 'tailscale'
  | 'wireguard'
  | 'openvpn';

const CONFIG: Record<KnownType, { label: string; color: string; icon: React.ReactNode }> = {
  server: {
    label: 'Server',
    color: 'blue',
    icon: <HiOutlineServer size={13} />,
  },
  git: {
    label: 'Git',
    color: 'orange',
    icon: <HiOutlineCode size={13} />,
  },
  vault: {
    label: 'Vault',
    color: 'grape',
    icon: <HiOutlineLockClosed size={13} />,
  },
  galaxy: {
    label: 'Galaxy',
    color: 'orange',
    icon: <HiOutlineCube size={13} />,
  },
  aws: { label: 'AWS', color: 'cyan', icon: <HiOutlineCloud size={13} /> },
  azure: { label: 'Azure', color: 'cyan', icon: <HiOutlineCloud size={13} /> },
  gcp: { label: 'Google Cloud', color: 'cyan', icon: <HiOutlineCloud size={13} /> },
  vmware: { label: 'VMware', color: 'cyan', icon: <HiOutlineCloud size={13} /> },
  hashicorp_vault: { label: 'Vault store', color: 'grape', icon: <HiOutlineKey size={13} /> },
  aws_secrets_manager: { label: 'AWS secrets', color: 'grape', icon: <HiOutlineKey size={13} /> },
  tailscale: {
    label: 'Tailscale',
    color: 'teal',
    icon: <HiOutlineWifi size={13} />,
  },
  wireguard: {
    label: 'WireGuard',
    color: 'orange',
    icon: <HiOutlineLockClosed size={13} />,
  },
  openvpn: {
    label: 'OpenVPN',
    color: 'indigo',
    icon: <HiOutlineGlobeAlt size={13} />,
  },
};

export default function CredentialTypeCell({ value }: { value?: string | null }) {
  const config = value ? CONFIG[value as KnownType] : null;

  if (!config) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        —
      </Text>
    );
  }

  return (
    <Badge
      size="sm"
      variant="light"
      color={config.color}
      radius="sm"
      leftSection={config.icon}
    >
      {config.label}
    </Badge>
  );
}
