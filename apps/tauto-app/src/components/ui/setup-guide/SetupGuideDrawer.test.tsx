import { MantineProvider } from '@mantine/core';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeAll } from 'vitest';
import SetupGuideDrawer from './SetupGuideDrawer';
import type { SetupGuide, SetupGuideTest } from '@/types';

// jsdom ships neither of these, and the drawer's progress rail needs the first.
beforeAll(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
});

const guide: SetupGuide = {
  id: 'kubernetes',
  title: 'Connect your own cluster',
  steps: [
    { id: 'one', title: 'Create a ServiceAccount', blocks: [{ kind: 'text', body: 'Step one body' }] },
    { id: 'skipped', title: 'Never rendered', blocks: [], when: false },
    {
      id: 'two',
      title: 'Mint a token',
      tone: 'warning',
      blocks: [{ kind: 'note', tone: 'warning', body: 'Treat it like a password' }],
    },
  ],
  cta: { label: 'Configure cluster', href: '/core/acme/workspace/kubernetes/create' },
};

function renderDrawer(
  overrides: { guide?: SetupGuide; test?: SetupGuideTest; onClose?: () => void } = {},
) {
  return render(
    <MantineProvider>
      <SetupGuideDrawer
        opened
        onClose={overrides.onClose ?? (() => {})}
        guide={overrides.guide ?? guide}
        test={overrides.test}
      />
    </MantineProvider>,
  );
}

describe('SetupGuideDrawer', () => {
  it('renders the rendered steps in order inside an ordered list', () => {
    renderDrawer();
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual(['Create a ServiceAccount', 'Mint a token']);
    expect(screen.getByText('Create a ServiceAccount').closest('ol')).toBeInTheDocument();
  });

  it('drops a step with when:false and keeps the remaining ordinals contiguous', () => {
    renderDrawer();
    expect(screen.queryByText('Never rendered')).not.toBeInTheDocument();
    expect(screen.getByText('Step 1 of 2', { selector: 'p' })).toBeInTheDocument();
  });

  it('renders a warning step body', () => {
    renderDrawer();
    expect(screen.getByText('Treat it like a password')).toBeInTheDocument();
  });

  it('links the CTA to the guide href', () => {
    renderDrawer();
    expect(screen.getByRole('link', { name: /configure cluster/i })).toHaveAttribute(
      'href',
      '/core/acme/workspace/kubernetes/create',
    );
  });

  it('shows the disabled reason instead of a link when the user cannot write', () => {
    renderDrawer({
      guide: {
        ...guide,
        cta: { ...guide.cta, disabled: true, disabledReason: 'You need admin permissions' },
      },
    });
    expect(screen.queryByRole('link', { name: /configure cluster/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /configure cluster/i })).toBeInTheDocument();
  });

  it('closes on Escape', async () => {
    const onClose = vi.fn();
    renderDrawer({ onClose });

    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalled();
  });

  it('gives each copy control a distinct accessible name', () => {
    renderDrawer({
      guide: {
        ...guide,
        steps: [
          {
            id: 'one',
            title: 'Step',
            blocks: [
              { kind: 'code', label: 'Create the account', code: 'kubectl create sa x' },
              { kind: 'copy', label: 'SCIM base URL', value: 'https://example.com/scim' },
            ],
          },
        ],
      },
    });

    expect(screen.getByRole('button', { name: 'Copy Create the account' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy SCIM base URL' })).toBeInTheDocument();
  });

  it('runs the test action and reports the result in a live region', async () => {
    const run = vi.fn().mockResolvedValue({ success: true, message: 'Connected to v1.31.2' });
    renderDrawer({ test: { label: 'Test connection', run } });

    await userEvent.click(screen.getByRole('button', { name: /test connection/i }));

    await waitFor(() => {
      expect(run).toHaveBeenCalledOnce();
      expect(screen.getByRole('status')).toHaveTextContent('Connected to v1.31.2');
    });
  });
});
