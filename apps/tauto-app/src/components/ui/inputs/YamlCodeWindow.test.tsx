import { useForm } from '@mantine/form';
import { describe, expect, it, vi } from 'vitest';

import { ThemeProvider } from '@/contexts/ThemeContext';
import { render, screen, userEvent, waitFor } from '@/test/render';
import YamlCodeWindow from './YamlCodeWindow';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => '/' }));

function Harness() {
  const form = useForm({ initialValues: { environment: 'a: 1' } });
  return (
    <ThemeProvider>
      <YamlCodeWindow form={form as never} yamlError={null} setYamlError={() => {}} title="Env YAML" />
    </ThemeProvider>
  );
}

describe('YamlCodeWindow fullscreen', () => {
  it('opens as a named dialog and Escape closes it', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: /enter fullscreen/i }));
    expect(await screen.findByRole('dialog', { name: 'Env YAML' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
