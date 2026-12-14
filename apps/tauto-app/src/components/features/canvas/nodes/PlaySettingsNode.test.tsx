import type { NodeProps } from '@xyflow/react';
import { useForm } from '@mantine/form';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent, within } from '@/test/render';
import type { SurveyQuestion } from '@/types';
import PlaySettingsNode from './PlaySettingsNode';

// The card renders outside a flow: its link dots need a node id it does not have.
vi.mock('@xyflow/react', async (original) => ({
  ...(await original<typeof import('@xyflow/react')>()),
  Handle: () => null,
  NodeToolbar: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useNodeConnections: () => [],
}));

/** The builder's node bound to a real form, as the play form wires it. */
function Builder() {
  const form = useForm({ initialValues: { survey: [] as SurveyQuestion[] } });
  const props = { data: { kind: 'survey', form }, selected: false } as unknown as NodeProps;
  return <PlaySettingsNode {...props} />;
}

describe('PlaySettingsNode', () => {
  it('edits the survey through the form view section, in a modal', async () => {
    render(<Builder />);
    expect(screen.getByText('No questions')).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: 'Edit survey' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add question' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Done' }));

    expect(screen.getByText('1 question')).toBeTruthy();
  });

  it('only sums up in the viewer', () => {
    const props = {
      data: { kind: 'infrastructure', values: { run_on: 'tauto', connected_network: 'office' } },
      selected: false,
    } as unknown as NodeProps;
    render(<PlaySettingsNode {...props} />);

    expect(screen.getByText('Managed cluster')).toBeTruthy();
    expect(screen.getByText('VPN: office')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /edit/i })).toBeNull();
  });
});
