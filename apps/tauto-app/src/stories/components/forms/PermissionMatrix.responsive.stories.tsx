/**
 * Permission Matrix — narrow viewport story.
 * The matrix has no internal scroll of its own (vertical or horizontal) —
 * this shows how the table itself behaves at narrow widths, relying only
 * on whatever ancestor (page/modal) actually scrolls.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Paper, Stack, Text } from '@mantine/core';
import '@mantine/core/styles.css';
import { useState } from 'react';
import PermissionMatrix from '@/components/ui/forms/PermissionMatrix';
import { PermissionsMap } from '@/components/ui/forms/permissions/types';

const endpoints = ['credentials', 'hosts', 'inventories', 'plays', 'projects', 'roles', 'runs', 'namespace_users'];

const displayNames: Record<string, string> = {
  credentials: 'Credentials',
  hosts: 'Hosts',
  inventories: 'Inventories',
  plays: 'Plays',
  projects: 'Projects',
  roles: 'IAM Roles',
  runs: 'Runs',
  namespace_users: 'Users',
};

const NarrowPermissionMatrix = () => {
  const [value, setValue] = useState<PermissionsMap>({
    credentials: 'r',
    hosts: 'rw',
    inventories: 'rwd',
  });

  return (
    <Stack gap="md">
      <Text size="sm" c="dimmed">Resize the viewport (or use the Storybook viewport toolbar) to see how the table behaves at narrow widths — no internal scroll, the columns just compress.</Text>
      <PermissionMatrix endpoints={endpoints} value={value} onChange={setValue} displayNames={displayNames} />
    </Stack>
  );
};

const meta: Meta<typeof PermissionMatrix> = {
  title: 'Core/Forms/PermissionMatrix',
  component: PermissionMatrix,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Paper p="xl" withBorder>
          <Story />
        </Paper>
      </MantineProvider>
    ),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof PermissionMatrix>;

export const NarrowViewport: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <NarrowPermissionMatrix />,
};

// Replicates the exact scroll-container classes from Frame/Core.tsx (page)
// and Modal.tsx (modal body) around the matrix. The matrix has no internal
// scroll container of its own — `stickyHeader` sticks relative to whichever
// real ancestor scrolls (here, the modal body), which only works because
// nothing between the header and that ancestor sets its own `overflow`.
const ModalScrollSimulation = () => {
  const [value, setValue] = useState<PermissionsMap>({ credentials: 'r', hosts: 'rw', inventories: 'rwd' });

  return (
    <div className="h-[900px] flex flex-col overflow-y-auto border border-line" data-testid="page-scroller">
      <div className="p-4 text-sm text-content-muted">Simulated page content above the modal</div>
      <div className="flex flex-col overflow-hidden border-2 border-dashed border-line m-4" style={{ height: 700 }}>
        <div className="p-2 text-xs text-content-muted">Simulated modal header</div>
        <div className="flex-1 min-h-0 overflow-y-auto p-4" data-testid="modal-body-scroller">
          <PermissionMatrix endpoints={endpoints} value={value} onChange={setValue} displayNames={displayNames} />
        </div>
      </div>
      <div className="p-4 text-sm text-content-muted">Simulated page content below the modal</div>
    </div>
  );
};

export const InsideModal: Story = {
  render: () => <ModalScrollSimulation />,
};
