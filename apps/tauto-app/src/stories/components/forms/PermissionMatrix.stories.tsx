/* eslint-disable react-hooks/rules-of-hooks */
/**
 * Permission Matrix Component Stories
 * Dynamic stories for role permission configuration
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Paper, Stack, Text } from '@mantine/core';
import '@mantine/core/styles.css';
import PermissionMatrix from '@/components/ui/forms/PermissionMatrix';
import { useState } from 'react';
import { PermissionsMap } from '@/components/ui/forms/permissions/types';

// Default endpoints for Tauto
const defaultEndpoints = [
  'credentials',
  'hosts',
  'inventories',
  'plays',
  'projects',
  'roles',
  'runs',
  'namespace_users',
];

const displayNames: Record<string, string> = {
  credentials: 'Credentials',
  hosts: 'Hosts',
  inventories: 'Inventories',
  plays: 'Plays',
  projects: 'Projects',
  roles: 'IAM Roles',
  runs: 'Runs',
  namespace_users: 'Users',
};

// Interactive Permission Matrix
const InteractivePermissionMatrix = ({
  endpoints = defaultEndpoints,
  initialValue = {},
  disabled = false,
  hideControls = false,
}: {
  endpoints?: string[];
  initialValue?: PermissionsMap;
  disabled?: boolean;
  hideControls?: boolean;
}) => {
  const [value, setValue] = useState<PermissionsMap>(initialValue);

  return (
    <Stack gap="md">
      <PermissionMatrix
        endpoints={endpoints}
        value={value}
        onChange={setValue}
        disabled={disabled}
        displayNames={displayNames}
        hideControls={hideControls}
      />
      <Paper p="sm" withBorder className="bg-gray-50 dark:bg-gray-800">
        <Text size="xs" fw={600} mb="xs">Current Permissions:</Text>
        <Text size="xs" ff="monospace" className="whitespace-pre">
          {JSON.stringify(value, null, 2)}
        </Text>
      </Paper>
    </Stack>
  );
};

const meta: Meta<typeof PermissionMatrix> = {
  title: 'Core/Forms/PermissionMatrix',
  component: PermissionMatrix,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Paper p="xl" withBorder className="max-w-4xl">
          <Story />
        </Paper>
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'IAM Permission matrix for configuring role-based access control. Supports read (r), write (w), and delete (d) permissions per API endpoint. Used when defining IAM role blueprints.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    disabled: {
      control: 'boolean',
      description: 'Disable all permission toggles',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    hideControls: {
      control: 'boolean',
      description: 'Hide the preset bar and search',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof PermissionMatrix>;

// Default interactive
export const Default: Story = {
  render: () => <InteractivePermissionMatrix />,
};

// With initial values
export const WithInitialValues: Story = {
  render: () => (
    <InteractivePermissionMatrix
      initialValue={{
        credentials: 'r',
        hosts: 'rw',
        inventories: 'rwd',
        plays: 'r',
        projects: 'rw',
        roles: '',
        runs: 'r',
        namespace_users: '',
      }}
    />
  ),
};

// Read-only preset
export const ReadOnlyPreset: Story = {
  render: () => (
    <InteractivePermissionMatrix
      initialValue={{
        credentials: 'r',
        hosts: 'r',
        inventories: 'r',
        plays: 'r',
        projects: 'r',
        roles: 'r',
        runs: 'r',
        namespace_users: 'r',
      }}
    />
  ),
};

// Full access preset
export const FullAccessPreset: Story = {
  render: () => (
    <InteractivePermissionMatrix
      initialValue={{
        credentials: 'rwd',
        hosts: 'rwd',
        inventories: 'rwd',
        plays: 'rwd',
        projects: 'rwd',
        roles: 'rwd',
        runs: 'rwd',
        namespace_users: 'rwd',
      }}
    />
  ),
};

// Disabled state
export const Disabled: Story = {
  render: () => (
    <InteractivePermissionMatrix
      initialValue={{
        credentials: 'r',
        hosts: 'rw',
        inventories: 'rwd',
        plays: 'r',
        projects: 'rw',
        roles: '',
        runs: 'r',
        namespace_users: '',
      }}
      disabled={true}
    />
  ),
};

// Without controls (view only)
export const ViewOnly: Story = {
  render: () => (
    <InteractivePermissionMatrix
      initialValue={{
        credentials: 'r',
        hosts: 'rw',
        inventories: 'rwd',
        plays: 'r',
        projects: 'rw',
        roles: '',
        runs: 'r',
        namespace_users: '',
      }}
      hideControls={true}
      disabled={true}
    />
  ),
};

// Minimal endpoints
export const MinimalEndpoints: Story = {
  render: () => (
    <InteractivePermissionMatrix
      endpoints={['credentials', 'hosts', 'inventories']}
      initialValue={{
        credentials: 'rw',
        hosts: 'r',
        inventories: 'rwd',
      }}
    />
  ),
};

// Custom endpoint names
export const CustomEndpoints: Story = {
  render: () => {
    const [value, setValue] = useState<PermissionsMap>({
      users: 'rw',
      documents: 'r',
      settings: 'rwd',
    });

    return (
      <PermissionMatrix
        endpoints={['users', 'documents', 'settings', 'reports', 'analytics']}
        value={value}
        onChange={setValue}
        displayNames={{
          users: 'User Management',
          documents: 'Documents',
          settings: 'System Settings',
          reports: 'Reports',
          analytics: 'Analytics Dashboard',
        }}
      />
    );
  },
};

// IAM Role comparison
export const RoleComparison: Story = {
  render: () => {
    const viewerPermissions: PermissionsMap = {
      credentials: '',
      hosts: 'r',
      inventories: 'r',
      plays: 'r',
      projects: 'r',
      roles: '',
      runs: 'r',
      namespace_users: '',
    };

    const developerPermissions: PermissionsMap = {
      credentials: 'r',
      hosts: 'rw',
      inventories: 'rw',
      plays: 'rwd',
      projects: 'rwd',
      roles: '',
      runs: 'rwd',
      namespace_users: 'r',
    };

    const adminPermissions: PermissionsMap = {
      credentials: 'rwd',
      hosts: 'rwd',
      inventories: 'rwd',
      plays: 'rwd',
      projects: 'rwd',
      roles: 'rwd',
      runs: 'rwd',
      namespace_users: 'rwd',
    };

    return (
      <Stack gap="xl">
        <div>
          <Text fw={600} mb="sm" c="blue">Viewer IAM Role</Text>
          <PermissionMatrix
            endpoints={defaultEndpoints}
            value={viewerPermissions}
            onChange={() => {}}
            displayNames={displayNames}
            disabled
            hideControls
          />
        </div>
        
        <div>
          <Text fw={600} mb="sm" c="orange">Developer IAM Role</Text>
          <PermissionMatrix
            endpoints={defaultEndpoints}
            value={developerPermissions}
            onChange={() => {}}
            displayNames={displayNames}
            disabled
            hideControls
          />
        </div>
        
        <div>
          <Text fw={600} mb="sm" c="red">Admin IAM Role</Text>
          <PermissionMatrix
            endpoints={defaultEndpoints}
            value={adminPermissions}
            onChange={() => {}}
            displayNames={displayNames}
            disabled
            hideControls
          />
        </div>
      </Stack>
    );
  },
};

// Empty state
export const EmptyEndpoints: Story = {
  render: () => {
    const [value, setValue] = useState<PermissionsMap>({});

    return (
      <PermissionMatrix
        endpoints={[]}
        value={value}
        onChange={setValue}
        displayNames={displayNames}
      />
    );
  },
};
