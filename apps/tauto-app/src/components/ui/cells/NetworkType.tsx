'use client';

import { Badge } from '@mantine/core';
import CredentialTypeCell from '@/components/ui/cells/CredentialType';
import { VpnProviderLogo } from '@/components/ui/logos/VpnProviderLogo';
import { VPN_PROVIDER_META, isVpnProvider } from '@/components/ui/logos/vpnProviders';

/**
 * Type cell that renders the real VPN provider brand logo for connected
 * networks (tailscale / wireguard / openvpn). Any other value (credentials
 * tables share the same `type` column key: server / git) is delegated to
 * CredentialTypeCell so its rendering stays unchanged.
 */
export default function NetworkTypeCell({ value }: { value?: string | null }) {
  if (value && isVpnProvider(value)) {
    const meta = VPN_PROVIDER_META[value];
    return (
      <Badge
        size="sm"
        variant="light"
        color={meta.color}
        leftSection={<VpnProviderLogo provider={value} size={13} />}
      >
        {meta.label}
      </Badge>
    );
  }
  return <CredentialTypeCell value={value} />;
}
