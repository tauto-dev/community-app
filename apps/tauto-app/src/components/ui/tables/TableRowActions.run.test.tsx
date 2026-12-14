import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent, waitFor, within } from '@/test/render';
import type { RunActionConfig, SurveyQuestion } from '@/types';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
const runEntity = vi.fn();
vi.mock('@/server/actions/run.actions', () => ({
  joinNamespace: vi.fn(),
  rerunRun: vi.fn(),
  runEntity: (...args: unknown[]) => runEntity(...args),
}));
vi.mock('@/lib/notifications', () => ({ notifyActionResult: () => true }));

import TableRowActions from './TableRowActions';

const survey: SurveyQuestion[] = [{ variable: 'version', label: 'Version', type: 'text', required: true }];

function renderRun(over: Partial<RunActionConfig> = {}) {
  const action: RunActionConfig = { type: 'run', entityName: 'deploy', namespace: 'ns', entityGroup: 'plays', ...over };
  render(<TableRowActions actions={[action]} isVisible />);
}

describe('plays table quick Run', () => {
  beforeEach(() => {
    runEntity.mockReset();
    runEntity.mockResolvedValue({ success: true, data: { run_name: 'deploy-1' } });
  });

  it('without a survey, launches straight away', async () => {
    renderRun();
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(runEntity).toHaveBeenCalledWith('plays', 'deploy', 'ns', undefined);
  });

  it('with a survey, asks it in the launch modal instead of launching bare', async () => {
    renderRun({ survey });
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(runEntity).not.toHaveBeenCalled();

    const dialog = await screen.findByRole('dialog');
    await userEvent.type(screen.getByLabelText(/Version/), '1.4.2');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Run' }));

    expect(runEntity).toHaveBeenCalledWith('plays', 'deploy', 'ns', { survey_answers: { version: '1.4.2' } });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
