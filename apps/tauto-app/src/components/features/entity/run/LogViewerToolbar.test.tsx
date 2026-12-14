import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { LogViewerToolbar } from './LogViewerToolbar';

vi.mock('@/lib/notifications', () => ({ toast: { success: vi.fn() } }));

const props: ComponentProps<typeof LogViewerToolbar> = {
  panelTitle: 'Execution console',
  panelDescription: 'Run output',
  activeTab: 'container',
  onTabChange: vi.fn(),
  hasSidecarLogs: false,
  logSource: 'db',
  isLive: false,
  isPollingEnabled: false,
  isRefreshing: false,
  statusLabel: 'Succeeded',
  statusCssKey: 'success',
  search: '',
  onSearchChange: vi.fn(),
  matchCount: 0,
  autoScroll: false,
  onAutoScrollToggle: vi.fn(),
  onRefresh: vi.fn(),
  activeLogs: 'tail',
  activeIsEmpty: false,
  runName: 'run one',
  namespace: 'team&one',
  logsTruncated: true,
};

describe('log window controls', () => {
  it('explains partial search/copy and downloads full logs via a browser link', () => {
    render(<MantineProvider><LogViewerToolbar {...props} /></MantineProvider>);
    expect(screen.getByRole('status')).toHaveTextContent('Showing recent output only');
    expect(screen.getByRole('textbox', { name: 'Search visible logs' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy visible logs' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Download full log' })).toHaveAttribute(
      'href', '/api/v1/runs/run%20one/logs?namespace=team%26one&download=1',
    );
  });
});
