import type { Meta, StoryObj } from '@storybook/react';
import { FormActions } from '@/components/ui/forms/FormActions';
import { Button, MantineProvider, TextInput } from '@mantine/core';
import '@mantine/core/styles.css';

const meta: Meta<typeof FormActions> = {
  title: 'Forms/FormActions',
  component: FormActions,
  decorators: [
    (Story) => (
      <MantineProvider>
        <div style={{ maxWidth: 600, padding: 24 }}>
          <form action="#">
            <TextInput label="Name" placeholder="Example field" mb="md" />
            <Story />
          </form>
        </div>
      </MantineProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof FormActions>;

export const Default: Story = {
  args: {
    submitLabel: 'Create Host',
    pendingText: 'Creating…',
  },
};

export const WithCancelLink: Story = {
  args: {
    submitLabel: 'Update Host',
    pendingText: 'Updating…',
    cancelHref: '#',
  },
};

export const WithError: Story = {
  args: {
    submitLabel: 'Create Host',
    pendingText: 'Creating…',
    cancelHref: '#',
    error: 'A host with this name already exists in the namespace.',
  },
};

export const WithSecondaryAction: Story = {
  args: {
    submitLabel: 'Save Cluster',
    pendingText: 'Saving…',
    cancelHref: '#',
    secondary: <Button variant="default">Test Connection</Button>,
  },
};

export const CustomSubmit: Story = {
  args: {
    cancelHref: '#',
    children: (
      <Button color="violet" onClick={() => {}}>
        Save Connection
      </Button>
    ),
  },
};
