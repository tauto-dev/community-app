import type { NodeProps } from '@xyflow/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent, within } from '@/test/render';
import type { SurveyQuestion } from '@/types';
import PlayNode from './PlayNode';

// The card renders outside a flow: its link dots need a node id it does not have.
vi.mock('@xyflow/react', async (original) => ({
  ...(await original<typeof import('@xyflow/react')>()),
  Handle: () => null,
  NodeToolbar: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useNodeConnections: () => [],
}));

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));
const runEntity = vi.fn();
vi.mock('@/server/actions/run.actions', () => ({ runEntity: (...args: unknown[]) => runEntity(...args) }));
vi.mock('@/lib/notifications', () => ({ notifyActionResult: () => true }));

const survey: SurveyQuestion[] = [{ variable: 'version', label: 'Version', type: 'text', required: true }];

function renderNode(data: Record<string, unknown> = {}) {
  const props = {
    data: { name: 'deploy', namespace: 'ns', interactive: true, ...data },
    selected: true,
  } as unknown as NodeProps;
  render(<PlayNode {...props} />);
}

describe('PlayNode Run on the overview canvas', () => {
  beforeEach(() => {
    push.mockClear();
    runEntity.mockReset();
    runEntity.mockResolvedValue({ success: true, data: { run_name: 'deploy-1' } });
  });

  it('without a survey, launches straight away', async () => {
    renderNode();
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(runEntity).toHaveBeenCalledWith('plays', 'deploy', 'ns', undefined);
  });

  it('with a survey, asks it in the launch modal instead of launching bare', async () => {
    renderNode({ survey });
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(runEntity).not.toHaveBeenCalled();

    const dialog = await screen.findByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText(/Version/), '1.4.2');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Run' }));

    expect(runEntity).toHaveBeenCalledWith('plays', 'deploy', 'ns', { survey_answers: { version: '1.4.2' } });
  });
});
