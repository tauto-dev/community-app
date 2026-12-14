import type { ConnectedNetworkType } from '@/types';

export type VpnProvider = ConnectedNetworkType;

export const VPN_PROVIDER_META: Record<VpnProvider, { label: string; color: string }> = {
  tailscale: { label: 'Tailscale', color: 'dark' },
  wireguard: { label: 'WireGuard', color: 'red' },
  openvpn: { label: 'OpenVPN', color: 'orange' },
};

export function isVpnProvider(value: string): value is VpnProvider {
  return value in VPN_PROVIDER_META;
}
