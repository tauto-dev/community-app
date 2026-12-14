import { beforeEach, expect, it, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@/test/render';
import { saveResourceViewAction } from '@/server/actions/preferences.actions';
import { toast } from '@/lib/notifications';
import { ResourceViewProvider, useResourceView } from '@/contexts/ResourceViewContext';
import { ResourceViewPicker } from './ResourceViewPicker';

vi.mock('@/server/actions/preferences.actions', () => ({ saveResourceViewAction: vi.fn() }));
vi.mock('@/lib/notifications', () => ({ toast: { error: vi.fn() } }));

function Harness() {
  const { view, setView } = useResourceView();
  return <ResourceViewPicker value={view} onChange={setView} />;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(saveResourceViewAction).mockResolvedValue({ success: true });
});

it('checks the saved view and saves a new choice', async () => {
  render(<ResourceViewProvider initial="form"><Harness /></ResourceViewProvider>);
  expect(screen.getByRole('radio', { name: /Form/ })).toBeChecked();

  await userEvent.click(screen.getByRole('radio', { name: /Visual/ }));

  expect(screen.getByRole('radio', { name: /Visual/ })).toBeChecked();
  await waitFor(() => expect(saveResourceViewAction).toHaveBeenCalledWith('visual'));
});

it('reverts and warns when saving fails', async () => {
  vi.mocked(saveResourceViewAction).mockResolvedValue({ success: false, error: 'boom' });
  render(<ResourceViewProvider initial="form"><Harness /></ResourceViewProvider>);

  await userEvent.click(screen.getByRole('radio', { name: /Visual/ }));

  await waitFor(() => expect(screen.getByRole('radio', { name: /Form/ })).toBeChecked());
  expect(toast.error).toHaveBeenCalled();
});
