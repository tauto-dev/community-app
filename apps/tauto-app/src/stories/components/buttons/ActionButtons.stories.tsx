/**
 * Action Buttons Stories
 * Stories for Create, Update, Delete, and Run buttons
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Group, Paper, Stack, Text, Button } from '@mantine/core';
import '@mantine/core/styles.css';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlinePlay } from 'react-icons/hi';
import Link from 'next/link';

// Mock Create Button
const MockCreateButton = ({ href = '#', children = 'Create' }: { href?: string; children?: React.ReactNode }) => (
  <Link href={href}>
    <Button
      variant="gradient"
      gradient={{ from: 'violet', to: 'purple', deg: 45 }}
      leftSection={<HiOutlinePlus size={16} />}
      className="shadow-lg hover:shadow-xl transition-all duration-200"
    >
      {children}
    </Button>
  </Link>
);

// Mock Light Create Button
const MockLightCreateButton = ({ href = '#', children = 'Create' }: { href?: string; children?: React.ReactNode }) => (
  <Link href={href}>
    <Button
      variant="light"
      color="violet"
      leftSection={<HiOutlinePlus size={16} />}
      className="transition-all duration-200 hover:bg-violet-100 dark:hover:bg-violet-900/30"
    >
      {children}
    </Button>
  </Link>
);

// Mock Update Button
const MockUpdateButton = ({ href = '#', children = 'Update' }: { href?: string; children?: React.ReactNode }) => (
  <Link href={href}>
    <Button
      variant="light"
      color="blue"
      leftSection={<HiOutlinePencil size={16} />}
      className="transition-all duration-200"
    >
      {children}
    </Button>
  </Link>
);

// Mock Delete Button
const MockDeleteButton = ({ 
  loading = false,
  entityName = 'item' 
}: { 
  loading?: boolean;
  entityName?: string;
}) => (
  <Button
    variant="light"
    color="red"
    leftSection={<HiOutlineTrash size={16} />}
    loading={loading}
    onClick={() => alert(`Delete ${entityName} clicked!`)}
    className="transition-all duration-200"
  >
    Delete
  </Button>
);

// Mock Run Button
const MockRunButton = ({ 
  loading = false,
  entityName = 'playbook' 
}: { 
  loading?: boolean;
  entityName?: string;
}) => (
  <Button
    variant="gradient"
    gradient={{ from: 'green', to: 'teal', deg: 45 }}
    leftSection={<HiOutlinePlay size={16} />}
    loading={loading}
    onClick={() => alert(`Run ${entityName} clicked!`)}
    className="shadow-lg hover:shadow-xl transition-all duration-200"
  >
    Run
  </Button>
);

// Create Button Meta
const createMeta: Meta<typeof MockCreateButton> = {
  title: 'Core/Buttons/CreateButton',
  component: MockCreateButton,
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
        component: 'Primary create button with gradient styling. Used for creating new resources.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    href: {
      control: 'text',
      description: 'Navigation target URL',
    },
    children: {
      control: 'text',
      description: 'Button label text',
    },
  },
};

export default createMeta;
type CreateStory = StoryObj<typeof MockCreateButton>;

export const CreateDefault: CreateStory = {
  args: {
    href: '/create',
    children: 'Create',
  },
};

export const CreateProject: CreateStory = {
  args: {
    href: '/projects/create',
    children: 'Create Project',
  },
};

export const CreateCredential: CreateStory = {
  args: {
    href: '/credentials/create',
    children: 'Create Credential',
  },
};

export const CreateHost: CreateStory = {
  args: {
    href: '/hosts/create',
    children: 'Add Host',
  },
};

export const CreateInventory: CreateStory = {
  args: {
    href: '/inventories/create',
    children: 'Create Inventory',
  },
};

export const CreatePlay: CreateStory = {
  args: {
    href: '/plays/create',
    children: 'Create Play',
  },
};

// Light Create variations
export const LightCreate: CreateStory = {
  render: () => (
    <MantineProvider>
      <MockLightCreateButton href="/create">Create</MockLightCreateButton>
    </MantineProvider>
  ),
};

export const LightCreateProject: CreateStory = {
  render: () => (
    <MantineProvider>
      <MockLightCreateButton href="/projects/create">New Project</MockLightCreateButton>
    </MantineProvider>
  ),
};

// Update Button stories
export const UpdateDefault: CreateStory = {
  render: () => (
    <MantineProvider>
      <MockUpdateButton href="/edit">Update</MockUpdateButton>
    </MantineProvider>
  ),
};

export const EditProject: CreateStory = {
  render: () => (
    <MantineProvider>
      <MockUpdateButton href="/projects/edit/1">Edit Project</MockUpdateButton>
    </MantineProvider>
  ),
};

export const EditCredential: CreateStory = {
  render: () => (
    <MantineProvider>
      <MockUpdateButton href="/credentials/edit/1">Edit Credential</MockUpdateButton>
    </MantineProvider>
  ),
};

// Delete Button stories
export const DeleteDefault: CreateStory = {
  render: () => (
    <MantineProvider>
      <MockDeleteButton entityName="item" />
    </MantineProvider>
  ),
};

export const DeleteLoading: CreateStory = {
  render: () => (
    <MantineProvider>
      <MockDeleteButton entityName="project" loading={true} />
    </MantineProvider>
  ),
};

// Run Button stories
export const RunDefault: CreateStory = {
  render: () => (
    <MantineProvider>
      <MockRunButton entityName="playbook" />
    </MantineProvider>
  ),
};

export const RunLoading: CreateStory = {
  render: () => (
    <MantineProvider>
      <MockRunButton entityName="playbook" loading={true} />
    </MantineProvider>
  ),
};

// All action buttons showcase
export const AllActionButtons: CreateStory = {
  render: () => (
    <MantineProvider>
      <Stack gap="xl">
        <div>
          <Text fw={600} mb="md">Create Buttons</Text>
          <Group gap="md">
            <MockCreateButton href="#">Create</MockCreateButton>
            <MockLightCreateButton href="#">Light Create</MockLightCreateButton>
          </Group>
        </div>
        
        <div>
          <Text fw={600} mb="md">Update Button</Text>
          <Group gap="md">
            <MockUpdateButton href="#">Update</MockUpdateButton>
          </Group>
        </div>

        <div>
          <Text fw={600} mb="md">Delete Button</Text>
          <Group gap="md">
            <MockDeleteButton entityName="item" />
            <MockDeleteButton entityName="item" loading={true} />
          </Group>
        </div>

        <div>
          <Text fw={600} mb="md">Run Button</Text>
          <Group gap="md">
            <MockRunButton entityName="playbook" />
            <MockRunButton entityName="playbook" loading={true} />
          </Group>
        </div>
      </Stack>
    </MantineProvider>
  ),
};

// Entity-specific button groups
export const ProjectActions: CreateStory = {
  render: () => (
    <MantineProvider>
      <Stack gap="md">
        <Text fw={600}>Project Actions</Text>
        <Group gap="md">
          <MockCreateButton href="/projects/create">New Project</MockCreateButton>
          <MockUpdateButton href="/projects/edit/1">Edit</MockUpdateButton>
          <MockDeleteButton entityName="project" />
        </Group>
      </Stack>
    </MantineProvider>
  ),
};

export const PlaybookActions: CreateStory = {
  render: () => (
    <MantineProvider>
      <Stack gap="md">
        <Text fw={600}>Playbook Actions</Text>
        <Group gap="md">
          <MockRunButton entityName="playbook" />
          <MockUpdateButton href="/plays/edit/1">Edit</MockUpdateButton>
          <MockDeleteButton entityName="playbook" />
        </Group>
      </Stack>
    </MantineProvider>
  ),
};

export const CredentialActions: CreateStory = {
  render: () => (
    <MantineProvider>
      <Stack gap="md">
        <Text fw={600}>Credential Actions</Text>
        <Group gap="md">
          <MockCreateButton href="/credentials/create">Add Credential</MockCreateButton>
          <MockUpdateButton href="/credentials/edit/1">Edit</MockUpdateButton>
          <MockDeleteButton entityName="credential" />
        </Group>
      </Stack>
    </MantineProvider>
  ),
};
