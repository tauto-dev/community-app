import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';
import type { SurveyQuestion } from '@/types';
import RunOptionsModal from './RunOptionsModal';

const survey: SurveyQuestion[] = [
  { variable: 'version', label: 'Version', type: 'text', required: true },
  { variable: 'replicas', label: 'Replicas', type: 'number', default: 2 },
  { variable: 'token', label: 'Token', type: 'secret' },
];

describe('RunOptionsModal with a survey', () => {
  it('needs the required answers, then sends only what was answered', async () => {
    const onRun = vi.fn();
    render(
      <RunOptionsModal
        opened
        onClose={vi.fn()}
        onRun={onRun}
        entityName="deploy"
        pending={false}
        survey={survey}
      />
    );

    const run = screen.getByRole('button', { name: 'Run' });
    expect(run).toBeDisabled();

    await userEvent.type(screen.getByLabelText(/Version/), '1.4.2');
    await userEvent.type(screen.getByLabelText(/Token/), 's3cret');
    expect(run).toBeEnabled();
    await userEvent.click(run);

    // Replicas was left empty: the API applies its default.
    expect(onRun).toHaveBeenCalledWith({ survey_answers: { version: '1.4.2', token: 's3cret' } });
  });
});
