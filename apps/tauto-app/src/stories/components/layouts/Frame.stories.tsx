/**
 * Frame Layout Component Stories
 * Dynamic stories for the main application layout
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Text, Title, Stack, Group, Badge, Card } from "@mantine/core";
import '@mantine/core/styles.css';
import {
  HiOutlineLockClosed,
  HiOutlineUserGroup,
  HiOutlineCollection,
  HiOutlineFastForward,
  HiOutlineDocumentDownload,
  HiOutlineTerminal,
} from "react-icons/hi";

// Mock sidebar component for demonstration
const MockSidebar = ({ namespace = 'admin' }: { namespace?: string }) => {
  const navigationItems = [
    { icon: HiOutlineLockClosed, label: 'credentials', active: false },
    { icon: HiOutlineCollection, label: 'inventories', active: false },
    { icon: HiOutlineUserGroup, label: 'hosts', active: true },
    { icon: HiOutlineFastForward, label: 'plays', active: false },
    { icon: HiOutlineDocumentDownload, label: 'projects', active: false },
    { icon: HiOutlineTerminal, label: 'runs', active: false },
  ];

  return (
    <div className="w-64 h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 p-4">
      <div className="mb-6">
        <Text fw={700} size="lg" className="text-violet-600">Tauto</Text>
        <Badge color="violet" variant="light" mt="xs">{namespace}</Badge>
      </div>
      <Stack gap="xs">
        {navigationItems.map((item) => (
          <Group
            key={item.label}
            gap="sm"
            className={`px-3 py-2 rounded-md cursor-pointer transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 ${
              item.active
                ? 'text-violet-700 dark:text-violet-300'
                : ''
            }`}
          >
            <item.icon size={18} />
            <Text size="sm" fw={item.active ? 600 : 400} tt="capitalize">
              {item.label}
            </Text>
          </Group>
        ))}
      </Stack>
    </div>
  );
};

// Mock content area
const MockContent = ({ title = 'Dashboard', description = 'Welcome to the dashboard' }) => (
  <div className="flex-1 p-6 bg-gray-50 dark:bg-gray-950">
    <Stack gap="md">
      <div>
        <Title order={2}>{title}</Title>
        <Text c="dimmed">{description}</Text>
      </div>
      <Group gap="md">
        <Card shadow="sm" p="lg" radius="md" withBorder className="flex-1">
          <Text fw={500}>Total Hosts</Text>
          <Title order={1} className="text-violet-600">24</Title>
        </Card>
        <Card shadow="sm" p="lg" radius="md" withBorder className="flex-1">
          <Text fw={500}>Active Runs</Text>
          <Title order={1} className="text-green-600">3</Title>
        </Card>
        <Card shadow="sm" p="lg" radius="md" withBorder className="flex-1">
          <Text fw={500}>Failed Runs</Text>
          <Title order={1} className="text-red-600">1</Title>
        </Card>
      </Group>
    </Stack>
  </div>
);

// Full layout mock
const MockFrameLayout = ({ 
  namespace = 'admin',
  contentTitle = 'Dashboard',
  contentDescription = 'Manage your infrastructure'
}: {
  namespace?: string;
  contentTitle?: string;
  contentDescription?: string;
}) => (
  <div className="flex h-screen">
    <MockSidebar namespace={namespace} />
    <MockContent title={contentTitle} description={contentDescription} />
  </div>
);

const meta: Meta = {
  title: 'Layouts/Frame',
  decorators: [
    (Story) => (
      <MantineProvider>
        <Story />
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Main application frame layout with sidebar navigation and content area. Supports multiple namespaces.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    namespace: {
      control: 'select',
      options: ['admin', 'development', 'staging', 'production'],
      description: 'Current namespace context',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'admin' },
      },
    },
  },
};

export default meta;
type Story = StoryObj;

// Default frame
export const Default: Story = {
  render: () => <MockFrameLayout />,
};

// Different namespaces
export const AdminNamespace: Story = {
  render: () => <MockFrameLayout namespace="admin" contentTitle="Admin Dashboard" />,
};

export const DevelopmentNamespace: Story = {
  render: () => <MockFrameLayout namespace="development" contentTitle="Development Environment" />,
};

export const ProductionNamespace: Story = {
  render: () => <MockFrameLayout namespace="production" contentTitle="Production Environment" />,
};

// Sidebar only
export const SidebarOnly: Story = {
  render: () => (
    <div className="h-screen">
      <MockSidebar namespace="admin" />
    </div>
  ),
};

// Different content pages
export const HostsPage: Story = {
  render: () => (
    <MockFrameLayout 
      namespace="admin" 
      contentTitle="Hosts" 
      contentDescription="Manage your infrastructure hosts" 
    />
  ),
};

export const CredentialsPage: Story = {
  render: () => (
    <MockFrameLayout 
      namespace="admin" 
      contentTitle="Credentials" 
      contentDescription="Securely store your SSH keys and passwords" 
    />
  ),
};

export const PlaysPage: Story = {
  render: () => (
    <MockFrameLayout 
      namespace="development" 
      contentTitle="Plays" 
      contentDescription="Configure and manage your Ansible playbooks" 
    />
  ),
};

export const RunsPage: Story = {
  render: () => (
    <MockFrameLayout 
      namespace="staging" 
      contentTitle="Runs" 
      contentDescription="View playbook execution history" 
    />
  ),
};
