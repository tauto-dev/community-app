import type { Meta, StoryObj } from '@storybook/react';
import { PasswordStrengthIndicator } from '@/components/ui/forms/PasswordStrengthIndicator';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';

const meta: Meta<typeof PasswordStrengthIndicator> = {
  title: 'Shared/PasswordStrengthIndicator',
  component: PasswordStrengthIndicator,
  decorators: [
    (Story) => (
      <MantineProvider>
        <div style={{ maxWidth: 400, padding: 24 }}>
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof PasswordStrengthIndicator>;

export const Empty: Story = {
  args: { password: '' },
};

export const Weak: Story = {
  args: { password: 'abc' },
};

export const Medium: Story = {
  args: { password: 'Abc123' },
};

export const Strong: Story = {
  args: { password: 'Abc123!@#xyz' },
};
