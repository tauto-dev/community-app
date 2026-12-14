/**
 * Table Cell Components Stories
 * Dynamic stories for various table cell display components
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Paper, Table, Stack, Text, Group } from '@mantine/core';
import '@mantine/core/styles.css';
import StatusCell from '@/components/ui/cells/Status';
import BooleanCell from '@/components/ui/cells/Boolean';
import MaskedCell from '@/components/ui/cells/Masked';
import DefaultCell from '@/components/ui/cells/Default';
import { CreatedAtCell, ShortCreatedAtCell, CreatedByCell } from '@/components/ui/cells/Created';

// StatusCell Meta
const statusMeta: Meta<typeof StatusCell> = {
  title: 'Core/Tables/Cells/StatusCell',
  component: StatusCell,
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
        component: 'Status badge cell for displaying run/execution status (succeeded, failed, running).',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    value: {
      control: 'select',
      options: ['succeeded', 'succeed', 'failed', 'running', 'pending', 'unknown'],
      description: 'Status value to display',
      table: {
        type: { summary: 'string' },
      },
    },
  },
};

export default statusMeta;
type StatusStory = StoryObj<typeof StatusCell>;

// StatusCell Stories
export const Succeeded: StatusStory = {
  args: {
    value: 'succeeded',
  },
};

export const Failed: StatusStory = {
  args: {
    value: 'failed',
  },
};

export const Running: StatusStory = {
  args: {
    value: 'running',
  },
};

export const Unknown: StatusStory = {
  args: {
    value: 'pending',
  },
};

export const AllStatuses: StatusStory = {
  render: () => (
    <MantineProvider>
      <Stack gap="md">
        <Text fw={600}>All Status Variants</Text>
        <Group gap="md">
          <StatusCell value="succeeded" />
          <StatusCell value="failed" />
          <StatusCell value="running" />
          <StatusCell value="pending" />
        </Group>
      </Stack>
    </MantineProvider>
  ),
};

// BooleanCell Stories
export const BooleanTrue: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <BooleanCell value={true} />
      </Paper>
    </MantineProvider>
  ),
};

export const BooleanFalse: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <BooleanCell value={false} />
      </Paper>
    </MantineProvider>
  ),
};

export const BooleanNull: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <BooleanCell value={null} />
      </Paper>
    </MantineProvider>
  ),
};

export const AllBooleanValues: StatusStory = {
  render: () => (
    <MantineProvider>
      <Stack gap="md">
        <Text fw={600}>Boolean Cell Variants</Text>
        <Group gap="md">
          <Stack gap="xs" align="center">
            <BooleanCell value={true} />
            <Text size="xs" c="dimmed">true</Text>
          </Stack>
          <Stack gap="xs" align="center">
            <BooleanCell value={false} />
            <Text size="xs" c="dimmed">false</Text>
          </Stack>
          <Stack gap="xs" align="center">
            <BooleanCell value={null} />
            <Text size="xs" c="dimmed">null</Text>
          </Stack>
        </Group>
      </Stack>
    </MantineProvider>
  ),
};

// MaskedCell Stories
export const MaskedDefault: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <MaskedCell value="secret-api-key" />
      </Paper>
    </MantineProvider>
  ),
};

export const MaskedPassword: StatusStory = {
  render: () => (
    <MantineProvider>
      <Stack gap="md">
        <Text fw={600}>Masked Credentials</Text>
        <Stack gap="sm">
          <Group gap="md">
            <Text size="sm" w={100}>Password:</Text>
            <MaskedCell value="MySecurePassword123!" />
          </Group>
          <Group gap="md">
            <Text size="sm" w={100}>API Key:</Text>
            <MaskedCell value="sk-1234567890abcdef" />
          </Group>
          <Group gap="md">
            <Text size="sm" w={100}>Token:</Text>
            <MaskedCell value="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9" />
          </Group>
        </Stack>
      </Stack>
    </MantineProvider>
  ),
};

// DefaultCell Stories
export const DefaultString: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <DefaultCell value="Hello World" />
      </Paper>
    </MantineProvider>
  ),
};

export const DefaultNumber: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <DefaultCell value={42} />
      </Paper>
    </MantineProvider>
  ),
};

export const DefaultNotSet: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <DefaultCell value={null} />
      </Paper>
    </MantineProvider>
  ),
};

export const DefaultArray: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <DefaultCell value={['item1', 'item2', 'item3']} />
      </Paper>
    </MantineProvider>
  ),
};

export const AllDefaultValues: StatusStory = {
  render: () => (
    <MantineProvider>
      <Stack gap="md">
        <Text fw={600}>Default Cell Variants</Text>
        <Stack gap="sm">
          <Group gap="md">
            <Text size="sm" w={100}>String:</Text>
            <DefaultCell value="Hello World" />
          </Group>
          <Group gap="md">
            <Text size="sm" w={100}>Number:</Text>
            <DefaultCell value={12345} />
          </Group>
          <Group gap="md">
            <Text size="sm" w={100}>Array:</Text>
            <DefaultCell value={['a', 'b', 'c']} />
          </Group>
          <Group gap="md">
            <Text size="sm" w={100}>Empty:</Text>
            <DefaultCell value="" />
          </Group>
          <Group gap="md">
            <Text size="sm" w={100}>Null:</Text>
            <DefaultCell value={null} />
          </Group>
        </Stack>
      </Stack>
    </MantineProvider>
  ),
};

// CreatedAt Cell Stories
export const CreatedAtDefault: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <CreatedAtCell value="2024-01-15T10:30:00Z" />
      </Paper>
    </MantineProvider>
  ),
};

export const ShortCreatedAt: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <ShortCreatedAtCell value="2024-01-15T10:30:00Z" />
      </Paper>
    </MantineProvider>
  ),
};

export const CreatedBy: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <CreatedByCell value="john.doe@example.com" />
      </Paper>
    </MantineProvider>
  ),
};

export const AllDateCells: StatusStory = {
  render: () => (
    <MantineProvider>
      <Stack gap="md">
        <Text fw={600}>Date Cell Variants</Text>
        <Stack gap="sm">
          <Group gap="md">
            <Text size="sm" w={100}>Full Date:</Text>
            <CreatedAtCell value="2024-01-15T10:30:00Z" />
          </Group>
          <Group gap="md">
            <Text size="sm" w={100}>Short Date:</Text>
            <ShortCreatedAtCell value="2024-01-15T10:30:00Z" />
          </Group>
          <Group gap="md">
            <Text size="sm" w={100}>Created By:</Text>
            <CreatedByCell value="admin@example.com" />
          </Group>
        </Stack>
      </Stack>
    </MantineProvider>
  ),
};

// Combined table demo
export const TableDemo: StatusStory = {
  render: () => (
    <MantineProvider>
      <Paper p="lg" withBorder>
        <Text fw={600} mb="md">Table Cells Demo</Text>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Active</Table.Th>
              <Table.Th>API Key</Table.Th>
              <Table.Th>Created</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            <Table.Tr>
              <Table.Td><DefaultCell value="Project Alpha" /></Table.Td>
              <Table.Td><StatusCell value="succeeded" /></Table.Td>
              <Table.Td><BooleanCell value={true} /></Table.Td>
              <Table.Td><MaskedCell value="sk-xxx" /></Table.Td>
              <Table.Td><ShortCreatedAtCell value="2024-01-15T10:30:00Z" /></Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td><DefaultCell value="Project Beta" /></Table.Td>
              <Table.Td><StatusCell value="running" /></Table.Td>
              <Table.Td><BooleanCell value={true} /></Table.Td>
              <Table.Td><MaskedCell value="sk-yyy" /></Table.Td>
              <Table.Td><ShortCreatedAtCell value="2024-02-20T14:45:00Z" /></Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td><DefaultCell value="Project Gamma" /></Table.Td>
              <Table.Td><StatusCell value="failed" /></Table.Td>
              <Table.Td><BooleanCell value={false} /></Table.Td>
              <Table.Td><MaskedCell value="sk-zzz" /></Table.Td>
              <Table.Td><ShortCreatedAtCell value="2024-03-10T09:00:00Z" /></Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </Paper>
    </MantineProvider>
  ),
};
