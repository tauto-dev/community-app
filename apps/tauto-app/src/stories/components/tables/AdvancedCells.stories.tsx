/**
 * Advanced Table Cell Components Stories
 * Stories for URL, YAML, ExpiresAt, and other specialized cells
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Paper, Stack, Text, Group, Table } from '@mantine/core';
import '@mantine/core/styles.css';
import UrlCell from '@/components/ui/cells/UrlCell';
import ExpiresAtCell from '@/components/ui/cells/ExpiresAt';
import IpAddressCell from '@/components/ui/cells/IpAddress';

const meta: Meta<typeof UrlCell> = {
  title: 'Core/Tables/Cells/AdvancedCells',
  component: UrlCell,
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
        component: 'Advanced cell components for URLs, expiration dates, and YAML code display.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof UrlCell>;

// URL Cell Stories
export const UrlDefault: Story = {
  args: {
    value: 'https://example.com/api/v1',
  },
};

export const UrlLong: Story = {
  args: {
    value: 'https://github.com/organization/repository/tree/main/src/components',
  },
};

export const UrlNotSet: Story = {
  args: {
    value: '',
  },
};

export const AllUrlVariants: Story = {
  render: () => (
    <MantineProvider>
      <Stack gap="md">
        <Text fw={600}>URL Cell Variants</Text>
        <Stack gap="sm">
          <Group gap="md">
            <Text size="sm" w={120}>Standard URL:</Text>
            <UrlCell value="https://example.com" />
          </Group>
          <Group gap="md">
            <Text size="sm" w={120}>GitHub:</Text>
            <UrlCell value="https://github.com/user/repo" />
          </Group>
          <Group gap="md">
            <Text size="sm" w={120}>API Endpoint:</Text>
            <UrlCell value="https://api.example.com/v2/users" />
          </Group>
          <Group gap="md">
            <Text size="sm" w={120}>Long URL:</Text>
            <UrlCell value="https://subdomain.example.com/very/long/path/to/resource" />
          </Group>
          <Group gap="md">
            <Text size="sm" w={120}>Not Set:</Text>
            <UrlCell value="" />
          </Group>
        </Stack>
      </Stack>
    </MantineProvider>
  ),
};

// ExpiresAt Cell Stories
export const ExpiresAtFuture: Story = {
  render: () => {
    const futureDate = new Date();
    futureDate.setHours(futureDate.getHours() + 2);
    return (
      <MantineProvider>
        <Paper p="xl" withBorder>
          <ExpiresAtCell value={futureDate.toISOString()} />
        </Paper>
      </MantineProvider>
    );
  },
};

export const ExpiresAtSoon: Story = {
  render: () => {
    const soonDate = new Date();
    soonDate.setMinutes(soonDate.getMinutes() + 10);
    return (
      <MantineProvider>
        <Paper p="xl" withBorder>
          <ExpiresAtCell value={soonDate.toISOString()} />
        </Paper>
      </MantineProvider>
    );
  },
};

export const ExpiresAtExpired: Story = {
  render: () => {
    const pastDate = new Date();
    pastDate.setHours(pastDate.getHours() - 1);
    return (
      <MantineProvider>
        <Paper p="xl" withBorder>
          <ExpiresAtCell value={pastDate.toISOString()} />
        </Paper>
      </MantineProvider>
    );
  },
};

export const ExpiresAtNull: Story = {
  render: () => (
    <MantineProvider>
      <Paper p="xl" withBorder>
        <ExpiresAtCell value={null} />
      </Paper>
    </MantineProvider>
  ),
};

export const AllExpirationStates: Story = {
  render: () => {
    const expiredDate = new Date();
    expiredDate.setHours(expiredDate.getHours() - 2);
    
    const soonDate = new Date();
    soonDate.setMinutes(soonDate.getMinutes() + 5);
    
    const validFuture = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    return (
      <MantineProvider>
        <Stack gap="md">
          <Text fw={600}>Expiration States</Text>
          <Stack gap="sm">
            <Group gap="md">
              <Text size="sm" w={120} c="red">Expired:</Text>
              <ExpiresAtCell value={expiredDate.toISOString()} />
            </Group>
            <Group gap="md">
              <Text size="sm" w={120} c="yellow">Expiring Soon:</Text>
              <ExpiresAtCell value={soonDate.toISOString()} />
            </Group>
            <Group gap="md">
              <Text size="sm" w={120} c="green">Valid:</Text>
              <ExpiresAtCell value={validFuture.toISOString()} />
            </Group>
            <Group gap="md">
              <Text size="sm" w={120} c="dimmed">Not Set:</Text>
              <ExpiresAtCell value={null} />
            </Group>
          </Stack>
        </Stack>
      </MantineProvider>
    );
  },
};

// IP Address Cell Stories
export const IpV4Public: Story = {
  args: { value: '203.0.113.10' },
};

export const IpV6: Story = {
  args: { value: '2001:db8::dead:beef' },
};

export const AllIpVariants: Story = {
  render: () => (
    <MantineProvider>
      <Stack gap="md">
        <Text fw={600}>IP Address Cell — family tag + scope in tooltip</Text>
        <Stack gap="sm">
          {[
            ['IPv4 public', '203.0.113.10'],
            ['IPv4 private', '10.1.2.3'],
            ['IPv4 CGNAT', '100.76.224.28'],
            ['IPv4 loopback', '127.0.0.1'],
            ['IPv6 global', '2001:db8:85a3::8a2e:370:7334'],
            ['IPv6 unique-local', 'fd00::1234'],
            ['IPv6 link-local', 'fe80::1'],
            ['IPv6 loopback', '::1'],
            ['IPv4-mapped v6', '::ffff:203.0.113.10'],
            ['Hostname', 'server.example.com'],
            ['Not set', ''],
          ].map(([label, val]) => (
            <Group gap="md" key={label} wrap="nowrap">
              <Text size="sm" w={140} c="dimmed">
                {label}:
              </Text>
              <IpAddressCell value={val} />
            </Group>
          ))}
        </Stack>
      </Stack>
    </MantineProvider>
  ),
};

// Combined Advanced Cells Demo
export const InvitationTableDemo: Story = {
  render: () => {
    const now = Date.now();
    const invitations = [
      {
        email: 'john@example.com',
        expires: new Date(now + 2 * 60 * 60 * 1000).toISOString(),
        link: 'https://app.example.com/invite/abc123',
      },
      {
        email: 'jane@example.com',
        expires: new Date(now + 10 * 60 * 1000).toISOString(),
        link: 'https://app.example.com/invite/def456',
      },
      {
        email: 'bob@example.com',
        expires: new Date(now - 30 * 60 * 1000).toISOString(),
        link: 'https://app.example.com/invite/ghi789',
      },
    ];

    return (
      <MantineProvider>
        <Paper p="lg" withBorder>
          <Text fw={600} mb="md">Invitations Table</Text>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Email</Table.Th>
                <Table.Th>Expires</Table.Th>
                <Table.Th>Invitation Link</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {invitations.map((inv) => (
                <Table.Tr key={inv.email}>
                  <Table.Td>
                    <Text size="sm">{inv.email}</Text>
                  </Table.Td>
                  <Table.Td>
                    <ExpiresAtCell value={inv.expires} />
                  </Table.Td>
                  <Table.Td>
                    <UrlCell value={inv.link} />
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>
      </MantineProvider>
    );
  },
};

// Project Resources Demo
export const ProjectResourcesDemo: Story = {
  render: () => {
    const resources = [
      {
        name: 'GitHub Repository',
        url: 'https://github.com/company/project',
      },
      {
        name: 'Documentation',
        url: 'https://docs.example.com/guide',
      },
      {
        name: 'API Reference',
        url: 'https://api.example.com/swagger',
      },
      {
        name: 'CI/CD Pipeline',
        url: 'https://jenkins.example.com/job/deploy',
      },
      {
        name: 'Monitoring',
        url: '',
      },
    ];

    return (
      <MantineProvider>
        <Paper p="lg" withBorder>
          <Text fw={600} mb="md">Project Resources</Text>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Resource</Table.Th>
                <Table.Th>URL</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {resources.map((res) => (
                <Table.Tr key={res.name}>
                  <Table.Td>
                    <Text size="sm" fw={500}>{res.name}</Text>
                  </Table.Td>
                  <Table.Td>
                    <UrlCell value={res.url} />
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>
      </MantineProvider>
    );
  },
};
