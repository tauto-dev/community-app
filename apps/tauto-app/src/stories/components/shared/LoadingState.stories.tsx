import type { Meta, StoryObj } from '@storybook/react';
import { LoadingState, InlineLoader, ActionSpinner } from '@/components/ui/feedback/LoadingState';
import { MantineProvider, Group, Text } from '@mantine/core';
import '@mantine/core/styles.css';

const meta: Meta<typeof LoadingState> = {
  title: 'Shared/LoadingState',
  component: LoadingState,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Story />
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Loading indicator. Use compact for inline/partial areas.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    message: { control: 'text' },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    compact: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof LoadingState>;

export const Default: Story = {
  args: { size: 'md' },
};

export const WithMessage: Story = {
  args: { message: 'Fetching runs...', size: 'md' },
};

export const Compact: Story = {
  args: { message: 'Loading...', compact: true, size: 'sm' },
};

export const Inline: StoryObj = {
  name: 'InlineLoader',
  render: () => (
    <MantineProvider>
      <Group align="center" gap="sm">
        <InlineLoader size="xs" />
        <Text size="sm" c="dimmed">Saving changes</Text>
      </Group>
    </MantineProvider>
  ),
};

export const Action: StoryObj = {
  name: 'ActionSpinner',
  render: () => (
    <MantineProvider>
      <Group gap="xl">
        <ActionSpinner message="Deleting…" />
        <ActionSpinner size="xs" />
        <ActionSpinner message="Saving changes…" size="md" />
      </Group>
    </MantineProvider>
  ),
};
