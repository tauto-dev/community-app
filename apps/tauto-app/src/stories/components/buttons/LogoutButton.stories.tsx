/**
 * LogoutButton Component Stories
 * Dynamic stories with full control customization
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Group, Paper, Stack, Text } from '@mantine/core';
import '@mantine/core/styles.css';
import { Button } from '@mantine/core';
import { HiOutlineLogout } from 'react-icons/hi';

// Create a mock LogoutButton since the actual one calls server actions
const MockLogoutButton = ({ 
  variant = 'subtle', 
  size = 'sm',
  loading = false 
}: { 
  variant?: 'filled' | 'outline' | 'subtle' | 'light' | 'default';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
}) => {
  return (
    <Button
      onClick={() => alert('Logout clicked!')}
      variant={variant === 'filled' ? 'gradient' : variant}
      gradient={variant === 'filled' ? { from: 'red', to: 'pink', deg: 45 } : undefined}
      size={size}
      leftSection={<HiOutlineLogout size="1rem" />}
      loading={loading}
      disabled={loading}
      color="red"
      className={variant === 'filled' ? 'shadow-lg hover:shadow-2xl transition-all duration-200 hover:brightness-90' : 'transition-all duration-200 hover:brightness-90'}
    >
      {loading ? 'Signing out...' : 'Logout'}
    </Button>
  );
};

const meta: Meta<typeof MockLogoutButton> = {
  title: 'Core/Buttons/LogoutButton',
  component: MockLogoutButton,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Paper p="xl" withBorder>
          <Story />
        </Paper>
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Logout button with different variants and sizes. Handles user session termination with loading states.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['filled', 'outline', 'subtle', 'light', 'default'],
      description: 'Visual variant of the button',
      table: {
        type: { summary: "'filled' | 'outline' | 'subtle' | 'light' | 'default'" },
        defaultValue: { summary: 'subtle' },
      },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Size of the button',
      table: {
        type: { summary: "'xs' | 'sm' | 'md' | 'lg' | 'xl'" },
        defaultValue: { summary: 'sm' },
      },
    },
    loading: {
      control: 'boolean',
      description: 'Whether the button shows loading state',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof MockLogoutButton>;

// Default
export const Default: Story = {
  args: {
    variant: 'subtle',
    size: 'sm',
    loading: false,
  },
};

// Variants
export const Filled: Story = {
  args: {
    variant: 'filled',
    size: 'md',
  },
};

export const Outline: Story = {
  args: {
    variant: 'outline',
    size: 'md',
  },
};

export const Subtle: Story = {
  args: {
    variant: 'subtle',
    size: 'md',
  },
};

export const Light: Story = {
  args: {
    variant: 'light',
    size: 'md',
  },
};

// Sizes
export const ExtraSmall: Story = {
  args: {
    variant: 'light',
    size: 'xs',
  },
};

export const Small: Story = {
  args: {
    variant: 'light',
    size: 'sm',
  },
};

export const Medium: Story = {
  args: {
    variant: 'light',
    size: 'md',
  },
};

export const Large: Story = {
  args: {
    variant: 'light',
    size: 'lg',
  },
};

export const ExtraLarge: Story = {
  args: {
    variant: 'filled',
    size: 'xl',
  },
};

// Loading state
export const Loading: Story = {
  args: {
    variant: 'light',
    size: 'md',
    loading: true,
  },
};

// All variants showcase
export const AllVariants: Story = {
  render: () => (
    <MantineProvider>
      <Stack gap="lg">
        <Text fw={600}>Button Variants</Text>
        <Group gap="md">
          <MockLogoutButton variant="filled" size="md" />
          <MockLogoutButton variant="outline" size="md" />
          <MockLogoutButton variant="subtle" size="md" />
          <MockLogoutButton variant="light" size="md" />
          <MockLogoutButton variant="default" size="md" />
        </Group>
      </Stack>
    </MantineProvider>
  ),
};

// All sizes showcase
export const AllSizes: Story = {
  render: () => (
    <MantineProvider>
      <Stack gap="lg">
        <Text fw={600}>Button Sizes</Text>
        <Group gap="md" align="center">
          <MockLogoutButton variant="light" size="xs" />
          <MockLogoutButton variant="light" size="sm" />
          <MockLogoutButton variant="light" size="md" />
          <MockLogoutButton variant="light" size="lg" />
          <MockLogoutButton variant="light" size="xl" />
        </Group>
      </Stack>
    </MantineProvider>
  ),
};

// States comparison
export const StatesComparison: Story = {
  render: () => (
    <MantineProvider>
      <Stack gap="lg">
        <Text fw={600}>Button States</Text>
        <Group gap="md">
          <Stack gap="xs" align="center">
            <MockLogoutButton variant="filled" size="md" loading={false} />
            <Text size="xs" c="dimmed">Normal</Text>
          </Stack>
          <Stack gap="xs" align="center">
            <MockLogoutButton variant="filled" size="md" loading={true} />
            <Text size="xs" c="dimmed">Loading</Text>
          </Stack>
        </Group>
      </Stack>
    </MantineProvider>
  ),
};
