import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { useForm } from '@mantine/form';
import { describe, expect, it } from 'vitest';
import { PlayInfrastructureSection } from './PlayInfrastructureSection';

function Harness({ networks }: { networks?: { name: string; type: string }[] }) {
  const form = useForm({ initialValues: { run_on: 'auto', runner: '', connected_network: '', vault_credentials: [] as string[] } });
  return (
    <MantineProvider>
      <PlayInfrastructureSection form={form} connectedNetworks={networks as never} />
    </MantineProvider>
  );
}

describe('PlayInfrastructureSection connected network field', () => {
  it('is hidden when the edition provides no networks (community)', () => {
    render(<Harness />);
    expect(screen.queryByText('Connected Network (VPN)')).toBeNull();
  });

  it('is shown when networks are provided (cloud)', () => {
    render(<Harness networks={[]} />);
    expect(screen.getByText('Connected Network (VPN)')).toBeTruthy();
  });
});
