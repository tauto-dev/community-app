import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';
import type { InventorySource } from '@/types';

const mocks = vi.hoisted(() => ({
  saveInventorySource: vi.fn(),
  deleteInventorySource: vi.fn(),
  syncInventorySource: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('@/server/actions/inventory-source.actions', () => ({
  saveInventorySource: mocks.saveInventorySource,
  deleteInventorySource: mocks.deleteInventorySource,
  syncInventorySource: mocks.syncInventorySource,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
// CodeMirror needs the app's ThemeProvider; the panel only has to mount it.
vi.mock('@/components/ui/inputs/YamlCodeWindow', () => ({ default: () => <div data-testid="yaml" /> }));
vi.mock('@/lib/notifications', () => ({ notifyActionResult: (r: { success: boolean }) => r.success }));

import InventorySourcePanel from './InventorySourcePanel';

const credentials = [
  { name: 'prod-aws', type: 'aws' as const },
  { name: 'gcp-sa', type: 'gcp' as const },
  { name: 'deploy-ssh', type: 'server' as const },
];

const source = {
  plugin: 'aws_ec2',
  config: 'regions: [eu-west-3]\n',
  credential: 'prod-aws',
  host_credential: 'deploy-ssh',
  connected_network: null,
  cron: '0 * * * *',
  timezone: 'UTC',
  enabled: true,
  next_sync_at: null,
  synced_at: '2026-11-23T10:00:00Z',
  host_count: 2,
  last_sync_run_name: 'job-sync-cloud-1',
  last_error: '',
} as InventorySource;

describe('InventorySourcePanel', () => {
  beforeEach(() => {
    mocks.saveInventorySource.mockReset().mockResolvedValue({ success: true, data: null });
    mocks.syncInventorySource.mockReset().mockResolvedValue({ success: true, data: 'job-2' });
    mocks.refresh.mockReset();
  });

  it('offers only credentials matching the plugin, and saves the source', async () => {
    render(
      <InventorySourcePanel
        namespace="ns"
        inventory="cloud"
        source={null}
        credentials={credentials}
        syncedHosts={[]}
        syncedTotal={0}
      />
    );

    expect(screen.getByRole('button', { name: 'Add cloud source' })).toBeDisabled();
    await userEvent.click(screen.getAllByLabelText(/Cloud credential/)[0]!);
    await userEvent.click(await screen.findByRole('option', { name: 'prod-aws', hidden: true }));
    expect(screen.queryByRole('option', { name: 'gcp-sa', hidden: true })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Add cloud source' }));

    expect(mocks.saveInventorySource).toHaveBeenCalledWith(
      'ns',
      'cloud',
      expect.objectContaining({ plugin: 'aws_ec2', credential: 'prod-aws', cron: '' })
    );
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it('syncs an existing source and lists its synced hosts', async () => {
    render(
      <InventorySourcePanel
        namespace="ns"
        inventory="cloud"
        source={source}
        credentials={credentials}
        syncedHosts={[{ name: 'i-1', groups: ['aws_ec2'], vars: { ansible_host: '203.0.113.5' } }]}
        syncedTotal={2}
      />
    );

    expect(screen.getByText('2 hosts')).toBeInTheDocument();
    expect(screen.getByText('203.0.113.5')).toBeInTheDocument();
    expect(screen.getByText(/first 1 of 2/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sync now' }));
    expect(mocks.syncInventorySource).toHaveBeenCalledWith('ns', 'cloud');
  });

  it('sends the chosen connected network', async () => {
    render(
      <InventorySourcePanel
        namespace="ns"
        inventory="dc"
        source={{ ...source, plugin: 'vmware_vm_inventory', credential: 'vc' } as InventorySource}
        credentials={[{ name: 'vc', type: 'vmware' as const }]}
        networks={['dc-vpn']}
        syncedHosts={[]}
        syncedTotal={0}
      />
    );

    await userEvent.click(screen.getAllByLabelText(/Through a connected network/)[0]!);
    await userEvent.click(await screen.findByRole('option', { name: 'dc-vpn', hidden: true }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(mocks.saveInventorySource).toHaveBeenCalledWith(
      'ns',
      'dc',
      expect.objectContaining({ connected_network: 'dc-vpn' })
    );
  });
});
