/**
 * PasswordRequirement Component Stories
 * Dynamic stories with full control customization
 */

import type { Meta, StoryObj } from '@storybook/react';
import { PasswordRequirement } from '@/components/ui/forms/PasswordRequirement';
import { MantineProvider, Paper, Stack, Text, Title } from '@mantine/core';
import '@mantine/core/styles.css';

const meta: Meta<typeof PasswordRequirement> = {
  title: 'Shared/PasswordRequirement',
  component: PasswordRequirement,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Paper p="md" withBorder>
          <Story />
        </Paper>
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Password requirement indicator showing whether a specific requirement is met. Used in password validation forms.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    meets: {
      control: 'boolean',
      description: 'Whether the requirement is met',
      table: {
        type: { summary: 'boolean' },
      },
    },
    label: {
      control: 'text',
      description: 'Text describing the requirement',
      table: {
        type: { summary: 'string' },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof PasswordRequirement>;

// Default - requirement met
export const Met: Story = {
  args: {
    meets: true,
    label: 'At least 8 characters',
  },
};

// Requirement not met
export const NotMet: Story = {
  args: {
    meets: false,
    label: 'At least 8 characters',
  },
};

// Various requirements - met
export const ContainsUppercase: Story = {
  args: {
    meets: true,
    label: 'Contains uppercase letter',
  },
};

export const ContainsLowercase: Story = {
  args: {
    meets: true,
    label: 'Contains lowercase letter',
  },
};

export const ContainsNumber: Story = {
  args: {
    meets: true,
    label: 'Contains a number',
  },
};

export const ContainsSpecialCharacter: Story = {
  args: {
    meets: false,
    label: 'Contains special character (!@#$%^&*)',
  },
};

export const NoSpaces: Story = {
  args: {
    meets: true,
    label: 'Does not contain spaces',
  },
};

// Full password requirements list
export const FullRequirementsList: Story = {
  render: () => (
    <MantineProvider>
      <Paper p="lg" withBorder className="max-w-md">
        <Stack gap="xs">
          <Title order={5} mb="sm">Password Requirements</Title>
          <PasswordRequirement meets={true} label="At least 8 characters" />
          <PasswordRequirement meets={true} label="Contains uppercase letter" />
          <PasswordRequirement meets={true} label="Contains lowercase letter" />
          <PasswordRequirement meets={false} label="Contains a number" />
          <PasswordRequirement meets={false} label="Contains special character (!@#$%^&*)" />
        </Stack>
      </Paper>
    </MantineProvider>
  ),
};

// Weak password example
export const WeakPassword: Story = {
  render: () => (
    <MantineProvider>
      <Paper p="lg" withBorder className="max-w-md">
        <Stack gap="xs">
          <Title order={5} mb="sm">Password: &quot;abc&quot;</Title>
          <PasswordRequirement meets={false} label="At least 8 characters" />
          <PasswordRequirement meets={false} label="Contains uppercase letter" />
          <PasswordRequirement meets={true} label="Contains lowercase letter" />
          <PasswordRequirement meets={false} label="Contains a number" />
          <PasswordRequirement meets={false} label="Contains special character" />
        </Stack>
      </Paper>
    </MantineProvider>
  ),
};

// Strong password example
export const StrongPassword: Story = {
  render: () => (
    <MantineProvider>
      <Paper p="lg" withBorder className="max-w-md">
        <Stack gap="xs">
          <Title order={5} mb="sm">Password: &quot;MyStr0ng!Pass&quot;</Title>
          <PasswordRequirement meets={true} label="At least 8 characters" />
          <PasswordRequirement meets={true} label="Contains uppercase letter" />
          <PasswordRequirement meets={true} label="Contains lowercase letter" />
          <PasswordRequirement meets={true} label="Contains a number" />
          <PasswordRequirement meets={true} label="Contains special character" />
        </Stack>
      </Paper>
    </MantineProvider>
  ),
};

// Interactive requirements demo
export const InteractiveRequirements: Story = {
  render: () => {
    const requirements = [
      { key: 'length', label: 'At least 8 characters', meets: true },
      { key: 'upper', label: 'Contains uppercase letter', meets: true },
      { key: 'lower', label: 'Contains lowercase letter', meets: true },
      { key: 'number', label: 'Contains a number', meets: false },
      { key: 'special', label: 'Contains special character', meets: false },
      { key: 'nospace', label: 'Does not contain spaces', meets: true },
    ];

    const metCount = requirements.filter(r => r.meets).length;
    const percentage = Math.round((metCount / requirements.length) * 100);

    return (
      <MantineProvider>
        <Paper p="lg" withBorder className="max-w-md">
          <Stack gap="md">
            <div>
              <Title order={5}>Password Strength: {percentage}%</Title>
              <Text size="sm" c="dimmed">
                {metCount} of {requirements.length} requirements met
              </Text>
            </div>
            <Stack gap="xs">
              {requirements.map((req) => (
                <PasswordRequirement key={req.key} meets={req.meets} label={req.label} />
              ))}
            </Stack>
          </Stack>
        </Paper>
      </MantineProvider>
    );
  },
};
