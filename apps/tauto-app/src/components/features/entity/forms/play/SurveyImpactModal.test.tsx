import { describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '@/test/render';
import type { SurveyImpact, SurveyQuestion } from '@/types';

vi.mock('@/server/actions/play.actions', () => ({ checkSurveyImpact: vi.fn() }));

import SurveyImpactModal from './SurveyImpactModal';

const survey: SurveyQuestion[] = [{ variable: 'version', label: 'Version', type: 'text', required: true }];
const launches: SurveyImpact[] = [
  { kind: 'workflow', name: 'nightly', step: 'go', step_label: 'Ship', problem: 'Version is required', answers: { gone: 'x' } },
  { kind: 'schedule', name: 'daily', step: '', step_label: '', problem: 'Version is required', answers: {} },
];

describe('SurveyImpactModal', () => {
  it('blocks the save until every launch is answered, then sends each one', async () => {
    const onSave = vi.fn();
    render(<SurveyImpactModal launches={launches} survey={survey} onCancel={vi.fn()} onSave={onSave} />);

    expect(screen.getByText('step “Ship”')).toBeInTheDocument();
    const save = screen.getByRole('button', { name: 'Save play' });
    expect(save).toBeDisabled();

    const [first] = screen.getAllByLabelText(/Version/);
    await userEvent.type(first!, '1.4');
    expect(save).toBeDisabled(); // the schedule still has no answer
    await userEvent.click(screen.getByRole('button', { name: 'Copy the first answers to all' }));
    expect(save).toBeEnabled();
    await userEvent.click(save);

    // The answer to a removed question ("gone") is not sent back.
    expect(onSave).toHaveBeenCalledWith([
      { kind: 'workflow', name: 'nightly', step: 'go', survey_answers: { version: '1.4' } },
      { kind: 'schedule', name: 'daily', step: '', survey_answers: { version: '1.4' } },
    ]);
  });
});
