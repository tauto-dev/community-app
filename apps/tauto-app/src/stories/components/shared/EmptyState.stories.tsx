import type { Meta, StoryObj } from '@storybook/react';
import { EmptyState } from '@/components/ui/feedback/EmptyState';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import {
  HiOutlineDocumentText,
  HiOutlineUsers,
  HiOutlineServer,
  HiOutlineKey,
  HiOutlineSearch,
  HiOutlineClipboardList,
} from 'react-icons/hi';

const meta: Meta<typeof EmptyState> = {
  title: 'Shared/EmptyState',
  component: EmptyState,
  decorators: [
    (Story) => (
      <MantineProvider>
        <div style={{
          minHeight: 300,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px dashed var(--border-strong)',
          borderRadius: 8,
        }}>
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Empty state component. Instructive and minimal — tells users what this resource does, not just "nothing here".',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    compact: { control: 'boolean' },
    icon: { control: false },
    action: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  args: {
    title: 'No credentials yet',
    description: 'Create a credential to authenticate Ansible against your hosts.',
    action: { label: 'New credential', onClick: () => {} },
  },
};

export const Compact: Story = {
  args: {
    title: 'No results',
    description: 'Try adjusting your search or filters.',
    compact: true,
  },
};

export const WithCustomIcon: Story = {
  args: {
    icon: <HiOutlineServer size={44} />,
    title: 'No hosts configured',
    description: 'Add hosts to your namespace to run plays against them.',
    action: { label: 'Add host', onClick: () => {} },
  },
};

export const SearchEmpty: Story = {
  args: {
    icon: <HiOutlineSearch size={44} />,
    title: 'No results found',
    description: 'Try adjusting your search term or filters.',
    compact: true,
  },
};

export const Credentials: Story = {
  args: {
    icon: <HiOutlineKey size={44} />,
    title: 'No credentials yet',
    description: 'Store SSH keys, passwords, or tokens for automated runs.',
    action: { label: 'New credential', onClick: () => {} },
  },
};

export const Inventories: Story = {
  args: {
    icon: <HiOutlineClipboardList size={44} />,
    title: 'No inventories yet',
    description: 'Create an inventory to group and configure your hosts.',
    action: { label: 'New inventory', onClick: () => {} },
  },
};

export const TeamMembers: Story = {
  args: {
    icon: <HiOutlineUsers size={44} />,
    title: 'No team members',
    description: 'Invite people to collaborate in this namespace.',
    action: { label: 'Invite member', onClick: () => {} },
  },
};

export const Projects: Story = {
  args: {
    icon: <HiOutlineDocumentText size={44} />,
    title: 'No projects yet',
    description: 'Link a Git repository to sync and run Ansible playbooks.',
    action: { label: 'New project', onClick: () => {} },
  },
};

export const NoAction: Story = {
  args: {
    title: 'Nothing here',
    description: 'This section is empty.',
  },
};
