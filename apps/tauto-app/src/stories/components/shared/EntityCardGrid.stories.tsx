import type { Meta, StoryObj } from '@storybook/react';
import { EntityCardGrid } from '@/components/ui/data-display/EntityCardGrid';
import { EntityCardActions } from '@/components/ui/data-display/EntityCardActions';
import { Card, Group, Text, ThemeIcon, Box, Badge } from '@mantine/core';
import { HiOutlineUserGroup } from 'react-icons/hi';

const meta: Meta<typeof EntityCardGrid> = {
  title: 'Shared/EntityCardGrid',
  component: EntityCardGrid,
  tags: ['autodocs'],
  decorators: [(Story) => <div style={{ maxWidth: 900, padding: 20 }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof EntityCardGrid>;

const SampleHeader = () => (
  <Group gap="xs" align="baseline">
    <Text fw={700} size="lg">Items</Text>
    <Badge variant="light" color="gray" radius="xl">3</Badge>
  </Group>
);

export const Default: Story = {
  args: {
    header: <SampleHeader />,
    cols: { base: 1, sm: 2, lg: 3 },
    children: [1, 2, 3].map((i) => (
      <Card key={i} withBorder radius="md" p="md">
        <Group justify="space-between" align="center">
          <Group gap="sm">
            <ThemeIcon size={32} radius="md" variant="light" color="indigo">
              <HiOutlineUserGroup size={16} />
            </ThemeIcon>
            <Box>
              <Text fw={600}>Item {i}</Text>
              <Text size="xs" c="dimmed">Description</Text>
            </Box>
          </Group>
          <EntityCardActions
            entityLabel={`Item ${i}`}
            viewHref="#"
            editHref="#"
            canWrite={true}
            onDelete={() => {}}
          />
        </Group>
      </Card>
    )),
  },
};

export const ReadOnly: Story = {
  args: {
    ...Default.args,
    children: [1, 2].map((i) => (
      <Card key={i} withBorder radius="md" p="md">
        <Group justify="space-between" align="center">
          <Text fw={600}>Read-only Item {i}</Text>
          <EntityCardActions
            entityLabel={`Item ${i}`}
            viewHref="#"
            editHref="#"
            canWrite={false}
            readOnlyReason="You need admin access"
          />
        </Group>
      </Card>
    )),
  },
};
