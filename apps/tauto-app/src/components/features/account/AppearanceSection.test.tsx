import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@/test/render';
import { saveAccentAction } from '@/server/actions/preferences.actions';
import { toast } from '@/lib/notifications';
import { AppearanceSection } from './AppearanceSection';

const setColorScheme = vi.fn();
vi.mock('@/contexts/ThemeContext', () => ({
  useTheme: () => ({ preference: 'light', setColorScheme, isMounted: true }),
}));
vi.mock('@/server/actions/preferences.actions', () => ({ saveAccentAction: vi.fn(), saveResourceViewAction: vi.fn() }));
vi.mock('@/lib/notifications', () => ({ toast: { error: vi.fn() } }));

const root = document.documentElement;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(saveAccentAction).mockResolvedValue({ success: true });
});

afterEach(() => {
  root.removeAttribute('data-accent');
  document.cookie = 'tauto_accent=; path=/; max-age=0';
});

it('offers every accent with the saved one checked', () => {
  render(<AppearanceSection savedAccent="ultraviolet" />);

  for (const name of ['Lime', 'Glacier', 'Ultraviolet', 'Rose', 'Ocean']) {
    expect(screen.getByRole('radio', { name })).toBeInTheDocument();
  }
  expect(screen.getByRole('radio', { name: 'Ultraviolet' })).toBeChecked();
});

it('applies a new accent at once and saves it', async () => {
  render(<AppearanceSection savedAccent={null} />);

  await userEvent.click(screen.getByRole('radio', { name: 'Ocean' }));

  expect(root.getAttribute('data-accent')).toBe('ocean');
  expect(document.cookie).toContain('tauto_accent=ocean');
  await waitFor(() => expect(saveAccentAction).toHaveBeenCalledWith('ocean'));
  expect(await screen.findByText('Saved to your account')).toBeInTheDocument();
});

it('reverts the accent when saving fails', async () => {
  vi.mocked(saveAccentAction).mockResolvedValue({ success: false, error: 'boom' });
  render(<AppearanceSection savedAccent="lime" />);

  await userEvent.click(screen.getByRole('radio', { name: 'Rose' }));

  await waitFor(() => expect(toast.error).toHaveBeenCalled());
  expect(root.hasAttribute('data-accent')).toBe(false);
  expect(screen.getByRole('radio', { name: 'Lime' })).toBeChecked();
});

it('switches the colour mode, including System', async () => {
  render(<AppearanceSection savedAccent={null} />);

  await userEvent.click(screen.getByText('System'));

  expect(setColorScheme).toHaveBeenCalledWith('auto');
});
