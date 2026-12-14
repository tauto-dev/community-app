import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import EntityPage from '@/components/ui/layout/EntityPage';

const meta: Meta<typeof EntityPage> = {
  title: 'Core/EntityPage',
  component: EntityPage,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Standard list page for all entity types. Clean typographic header — no gradients.',
      },
    },
  },
  decorators: [
    (Story) => (
      <MantineProvider>
        <div style={{ padding: 16 }}>
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof EntityPage>;

const mockEntities = [
  { id: 1, name: 'prod-ssh-key', status: 'succeeded', createdAt: '2024-01-15', updatedAt: '2024-03-10' },
  { id: 2, name: 'staging-token', status: 'running', createdAt: '2024-02-01', updatedAt: '2024-03-11' },
  { id: 3, name: 'dev-password', status: 'failed', createdAt: '2024-02-20', updatedAt: '2024-03-09' },
];

const pageMeta = { total_count: 3, page: 1, page_size: 10 };

export const WithData: Story = {
  args: {
    namespace: 'production',
    entityGroup: 'credentials',
    entities: mockEntities,
    columnsName: ['Name', 'Status', 'Updated At'],
    actionData: { remove: true, edit: true },
    meta: pageMeta,
  },
};

export const Empty: Story = {
  args: {
    namespace: 'production',
    entityGroup: 'credentials',
    entities: [],
    columnsName: ['Name', 'Status', 'Updated At'],
    actionData: { remove: true, edit: true },
    meta: { total_count: 0, page: 1, page_size: 10 },
    onEmptyMessage: 'Create a credential to authenticate Ansible against your hosts.',
  },
};

export const EmptyNoCreate: Story = {
  name: 'Empty (create disabled)',
  args: { ...Empty.args, disableCreateButton: true },
};
