import type { Meta, StoryObj } from '@storybook/react';
import { DateCell, UserCell } from '@/components/ui/data-display/DateCell';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import { HiOutlineCalendar, HiOutlinePencil } from 'react-icons/hi';

const meta: Meta = {
  title: 'Shared/DateCell',
  decorators: [
    (Story) => (
      <MantineProvider>
        <div style={{ padding: 24 }}>
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;

export const CreatedAt: StoryObj<typeof DateCell> = {
  render: () => (
    <DateCell
      value="2025-03-15T10:30:00Z"
      icon={<HiOutlineCalendar size={12} />}
      color="violet"
    />
  ),
};

export const UpdatedAt: StoryObj<typeof DateCell> = {
  render: () => (
    <DateCell
      value="2025-04-22T14:15:00Z"
      icon={<HiOutlinePencil size={12} />}
      color="blue"
    />
  ),
};

export const EmptyDate: StoryObj<typeof DateCell> = {
  render: () => (
    <DateCell
      value=""
      icon={<HiOutlineCalendar size={12} />}
      color="violet"
      emptyLabel="Never updated"
    />
  ),
};

export const UserCellDefault: StoryObj<typeof UserCell> = {
  render: () => <UserCell value="john.doe" color="violet" />,
};

export const UserCellEmpty: StoryObj<typeof UserCell> = {
  render: () => <UserCell value="" emptyLabel="No author" />,
};
