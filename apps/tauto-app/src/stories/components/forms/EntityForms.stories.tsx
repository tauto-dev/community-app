/**
 * Form Components Stories
 * Dynamic stories for various entity forms
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Paper, Stack, Text, TextInput, PasswordInput, Textarea, Select, Button, Group } from '@mantine/core';
import '@mantine/core/styles.css';
import { HiOutlineKey, HiOutlineServer, HiOutlineDocumentText, HiOutlineUser, HiOutlineLockClosed, HiOutlineGlobeAlt, HiOutlineCheck } from 'react-icons/hi';

// Mock Credential Form
const MockCredentialForm = ({ 
  isUpdate = false,
  initialData = {},
}: {
  isUpdate?: boolean;
  initialData?: {
    name?: string;
    description?: string;
    username?: string;
    password?: string;
    key?: string;
  };
}) => (
  <form onSubmit={(e) => { e.preventDefault(); alert('Form submitted!'); }}>
    <Stack gap="lg">
      <Paper p="md" radius="md" withBorder className="bg-gradient-to-br from-violet-50 to-blue-50 dark:from-gray-800 dark:to-gray-900">
        <Stack gap="md">
          <Group gap="xs">
            <HiOutlineKey className="text-violet-600 dark:text-violet-400" size={20} />
            <Text size="sm" fw={600} c="dimmed">General Information</Text>
          </Group>
          <TextInput
            name="name"
            label="Name"
            placeholder="Credential name"
            leftSection={<HiOutlineDocumentText size={16} />}
            disabled={isUpdate}
            defaultValue={initialData.name}
            required
          />
          <TextInput
            name="description"
            label="Description"
            placeholder="Credential description"
            leftSection={<HiOutlineDocumentText size={16} />}
            defaultValue={initialData.description}
          />
        </Stack>
      </Paper>

      <Paper p="md" radius="md" withBorder className="bg-gradient-to-br from-blue-50 to-brand-50 dark:from-gray-800 dark:to-gray-900">
        <Stack gap="md">
          <Group gap="xs">
            <HiOutlineLockClosed className="text-blue-600 dark:text-blue-400" size={20} />
            <Text size="sm" fw={600} c="dimmed">Authentication Details</Text>
          </Group>
          <TextInput
            name="username"
            label="Username"
            placeholder="SSH username"
            leftSection={<HiOutlineUser size={16} />}
            defaultValue={initialData.username}
          />
          <PasswordInput
            name="password"
            label="Password"
            placeholder="SSH password"
            leftSection={<HiOutlineLockClosed size={16} />}
            defaultValue={initialData.password}
          />
          <Textarea
            name="key"
            label="SSH Key"
            placeholder="Paste your SSH private key here..."
            minRows={4}
            defaultValue={initialData.key}
          />
        </Stack>
      </Paper>

      <Button 
        type="submit" 
        variant="gradient"
        gradient={{ from: 'violet', to: 'blue', deg: 45 }}
        leftSection={<HiOutlineCheck size={16} />}
      >
        {isUpdate ? 'Update Credential' : 'Create Credential'}
      </Button>
    </Stack>
  </form>
);

// Mock Host Form
const MockHostForm = ({ 
  isUpdate = false,
  initialData = {},
  credentials = ['ssh-prod', 'ssh-staging', 'aws-key'],
}: {
  isUpdate?: boolean;
  initialData?: {
    name?: string;
    description?: string;
    hostname?: string;
    ip?: string;
    credential?: string;
  };
  credentials?: string[];
}) => (
  <form onSubmit={(e) => { e.preventDefault(); alert('Form submitted!'); }}>
    <Stack gap="lg">
      <Paper p="md" radius="md" withBorder className="bg-gradient-to-br from-violet-50 to-blue-50 dark:from-gray-800 dark:to-gray-900">
        <Stack gap="md">
          <Group gap="xs">
            <HiOutlineServer className="text-violet-600 dark:text-violet-400" size={20} />
            <Text size="sm" fw={600} c="dimmed">Host Information</Text>
          </Group>
          <TextInput
            name="name"
            label="Name"
            placeholder="Host name"
            leftSection={<HiOutlineDocumentText size={16} />}
            disabled={isUpdate}
            defaultValue={initialData.name}
            required
          />
          <TextInput
            name="description"
            label="Description"
            placeholder="Host description"
            leftSection={<HiOutlineDocumentText size={16} />}
            defaultValue={initialData.description}
          />
        </Stack>
      </Paper>

      <Paper p="md" radius="md" withBorder className="bg-gradient-to-br from-blue-50 to-brand-50 dark:from-gray-800 dark:to-gray-900">
        <Stack gap="md">
          <Group gap="xs">
            <HiOutlineGlobeAlt className="text-blue-600 dark:text-blue-400" size={20} />
            <Text size="sm" fw={600} c="dimmed">Connection Details</Text>
          </Group>
          <TextInput
            name="hostname"
            label="Hostname"
            placeholder="Host hostname"
            leftSection={<HiOutlineServer size={16} />}
            defaultValue={initialData.hostname}
          />
          <TextInput
            name="ip"
            label="IP Address"
            placeholder="192.168.1.100"
            leftSection={<HiOutlineGlobeAlt size={16} />}
            defaultValue={initialData.ip}
          />
          <Select
            name="credential"
            label="Credential"
            placeholder="Select a credential"
            leftSection={<HiOutlineKey size={16} />}
            data={credentials}
            defaultValue={initialData.credential}
          />
        </Stack>
      </Paper>

      <Button 
        type="submit" 
        variant="gradient"
        gradient={{ from: 'violet', to: 'blue', deg: 45 }}
        leftSection={<HiOutlineCheck size={16} />}
      >
        {isUpdate ? 'Update Host' : 'Create Host'}
      </Button>
    </Stack>
  </form>
);

// Mock Project Form
const MockProjectForm = ({ 
  isUpdate = false,
  initialData = {},
  credentials = ['github-token', 'gitlab-token', 'bitbucket-key'],
}: {
  isUpdate?: boolean;
  initialData?: {
    name?: string;
    description?: string;
    repository?: string;
    branch?: string;
    credential?: string;
  };
  credentials?: string[];
}) => (
  <form onSubmit={(e) => { e.preventDefault(); alert('Form submitted!'); }}>
    <Stack gap="lg">
      <Paper p="md" radius="md" withBorder className="bg-gradient-to-br from-violet-50 to-blue-50 dark:from-gray-800 dark:to-gray-900">
        <Stack gap="md">
          <Group gap="xs">
            <HiOutlineDocumentText className="text-violet-600 dark:text-violet-400" size={20} />
            <Text size="sm" fw={600} c="dimmed">Project Information</Text>
          </Group>
          <TextInput
            name="name"
            label="Name"
            placeholder="Project name"
            disabled={isUpdate}
            defaultValue={initialData.name}
            required
          />
          <TextInput
            name="description"
            label="Description"
            placeholder="Project description"
            defaultValue={initialData.description}
          />
        </Stack>
      </Paper>

      <Paper p="md" radius="md" withBorder className="bg-gradient-to-br from-blue-50 to-brand-50 dark:from-gray-800 dark:to-gray-900">
        <Stack gap="md">
          <Group gap="xs">
            <HiOutlineGlobeAlt className="text-blue-600 dark:text-blue-400" size={20} />
            <Text size="sm" fw={600} c="dimmed">Repository Details</Text>
          </Group>
          <TextInput
            name="repository"
            label="Repository URL"
            placeholder="https://github.com/org/repo"
            defaultValue={initialData.repository}
            required
          />
          <TextInput
            name="branch"
            label="Branch"
            placeholder="main"
            defaultValue={initialData.branch || 'main'}
          />
          <Select
            name="credential"
            label="Git Credential"
            placeholder="Select a credential"
            leftSection={<HiOutlineKey size={16} />}
            data={credentials}
            defaultValue={initialData.credential}
          />
        </Stack>
      </Paper>

      <Button 
        type="submit" 
        variant="gradient"
        gradient={{ from: 'violet', to: 'blue', deg: 45 }}
        leftSection={<HiOutlineCheck size={16} />}
      >
        {isUpdate ? 'Update Project' : 'Create Project'}
      </Button>
    </Stack>
  </form>
);

const meta: Meta = {
  title: 'Core/Forms/EntityForms',
  decorators: [
    (Story) => (
      <MantineProvider>
        <Paper p="xl" withBorder className="max-w-2xl mx-auto">
          <Story />
        </Paper>
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Entity forms for creating and updating credentials, hosts, projects, and other resources.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

// Credential Form Stories
export const CredentialFormCreate: Story = {
  render: () => <MockCredentialForm isUpdate={false} />,
};

export const CredentialFormUpdate: Story = {
  render: () => (
    <MockCredentialForm 
      isUpdate={true}
      initialData={{
        name: 'production-ssh',
        description: 'SSH credentials for production servers',
        username: 'deploy',
      }}
    />
  ),
};

// Host Form Stories
export const HostFormCreate: Story = {
  render: () => <MockHostForm isUpdate={false} />,
};

export const HostFormUpdate: Story = {
  render: () => (
    <MockHostForm 
      isUpdate={true}
      initialData={{
        name: 'web-server-01',
        description: 'Primary web server',
        hostname: 'web01.example.com',
        ip: '10.0.0.50',
        credential: 'ssh-prod',
      }}
    />
  ),
};

// Project Form Stories
export const ProjectFormCreate: Story = {
  render: () => <MockProjectForm isUpdate={false} />,
};

export const ProjectFormUpdate: Story = {
  render: () => (
    <MockProjectForm 
      isUpdate={true}
      initialData={{
        name: 'ansible-playbooks',
        description: 'Main ansible playbooks repository',
        repository: 'https://github.com/company/ansible-playbooks',
        branch: 'main',
        credential: 'github-token',
      }}
    />
  ),
};

// All Forms Showcase
export const AllFormsShowcase: Story = {
  render: () => (
    <Stack gap="xl">
      <div>
        <Text fw={600} size="lg" mb="md" className="text-violet-600">Credential Form</Text>
        <MockCredentialForm isUpdate={false} />
      </div>
      <div>
        <Text fw={600} size="lg" mb="md" className="text-blue-600">Host Form</Text>
        <MockHostForm isUpdate={false} />
      </div>
      <div>
        <Text fw={600} size="lg" mb="md" className="text-green-600">Project Form</Text>
        <MockProjectForm isUpdate={false} />
      </div>
    </Stack>
  ),
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <MantineProvider>
        <div className="p-8 max-w-4xl mx-auto">
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
};

// Form with validation errors
export const FormWithErrors: Story = {
  render: () => (
    <form onSubmit={(e) => e.preventDefault()}>
      <Stack gap="lg">
        <Paper p="md" radius="md" withBorder className="bg-gradient-to-br from-violet-50 to-blue-50 dark:from-gray-800 dark:to-gray-900">
          <Stack gap="md">
            <TextInput
              name="name"
              label="Name"
              placeholder="Enter name"
              error="Name is required"
              required
            />
            <TextInput
              name="email"
              label="Email"
              placeholder="Enter email"
              error="Invalid email format"
            />
            <PasswordInput
              name="password"
              label="Password"
              placeholder="Enter password"
              error="Password must be at least 8 characters"
            />
          </Stack>
        </Paper>
        <Button type="submit" variant="gradient" gradient={{ from: 'violet', to: 'blue' }}>
          Submit
        </Button>
      </Stack>
    </form>
  ),
};

// Disabled form
export const DisabledForm: Story = {
  render: () => (
    <form>
      <Stack gap="lg">
        <Paper p="md" radius="md" withBorder className="bg-gray-100 dark:bg-gray-800">
          <Stack gap="md">
            <TextInput
              label="Name"
              value="read-only-credential"
              disabled
            />
            <TextInput
              label="Description"
              value="This form is read-only"
              disabled
            />
            <TextInput
              label="Username"
              value="admin"
              disabled
            />
            <PasswordInput
              label="Password"
              value="secretpassword"
              disabled
            />
          </Stack>
        </Paper>
        <Text size="sm" c="dimmed" ta="center">
          You do not have permission to edit this resource.
        </Text>
      </Stack>
    </form>
  ),
};
