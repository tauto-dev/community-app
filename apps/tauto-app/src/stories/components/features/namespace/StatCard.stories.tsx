import type { Meta, StoryObj } from '@storybook/react';
import { StatCard } from '@/components/ui/data-display/StatCard';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import {
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineTerminal,
  HiOutlineUsers,
  HiOutlineLockClosed,
} from 'react-icons/hi';

const meta: Meta<typeof StatCard> = {
  title: 'Features/Namespace/StatCard',
  component: StatCard,
  decorators: [
    (Story) => (
      <MantineProvider>
        <div style={{ maxWidth: 280, padding: 24 }}>
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof StatCard>;

export const Succeeded: Story = {
  args: {
    label: 'Succeeded Runs',
    value: 142,
    icon: <HiOutlineCheckCircle size={18} />,
    color: 'teal',
  },
};

export const Failed: Story = {
  args: {
    label: 'Failed Runs',
    value: 12,
    icon: <HiOutlineXCircle size={18} />,
    color: 'red',
  },
};

export const Clickable: Story = {
  args: {
    label: 'Total Runs',
    value: 200,
    icon: <HiOutlineTerminal size={18} />,
    color: 'grape',
    onClick: () => alert('Clicked!'),
  },
};

export const Users: Story = {
  args: {
    label: 'Users',
    value: 8,
    icon: <HiOutlineUsers size={18} />,
    color: 'cyan',
  },
};

export const Credentials: Story = {
  args: {
    label: 'Credentials',
    value: 15,
    icon: <HiOutlineLockClosed size={18} />,
    color: 'violet',
  },
};
