import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider } from '@mantine/core';
import { SimpleGrid } from '@mantine/core';
import {
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineTag,
  HiOutlineUser,
  HiOutlineServer,
  HiOutlineCalendar,
} from 'react-icons/hi';
import { StatCard } from '@/components/ui/data-display/StatCard';

const meta: Meta<typeof StatCard> = {
  title: 'Design System/StatCard',
  component: StatCard,
  decorators: [
    (Story) => (
      <MantineProvider>
        <div className="p-6 max-w-sm">
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
  args: {
    icon: <HiOutlineClock size={20} />,
    label: 'Duration',
    value: '4m 32s',
    color: 'violet',
    index: 0,
  },
};

export default meta;
type Story = StoryObj<typeof StatCard>;

export const Default: Story = {};

export const Accents: Story = {
  decorators: [
    (Story) => (
      <MantineProvider>
        <SimpleGrid cols={2} spacing="sm" className="p-6 max-w-2xl">
          <Story />
        </SimpleGrid>
      </MantineProvider>
    ),
  ],
  render: () => (
    <>
      <StatCard icon={<HiOutlineClock size={20} />}    label="Duration"    value="4m 32s"       color="violet" index={0} />
      <StatCard icon={<HiOutlineCheckCircle size={20} />} label="Status"   value="Succeeded"    color="teal"   index={1} />
      <StatCard icon={<HiOutlineTag size={20} />}      label="Play"        value="deploy-app"   color="blue"   index={2} />
      <StatCard icon={<HiOutlineUser size={20} />}     label="Triggered by" value="pierre"      color="indigo" index={3} />
      <StatCard icon={<HiOutlineServer size={20} />}   label="Inventory"   value="prod-servers" color="cyan"   index={4} />
      <StatCard icon={<HiOutlineCalendar size={20} />} label="Started at"  value="Apr 19 18:04" color="grape"  index={5} />
    </>
  ),
};

export const Staggered: Story = {
  decorators: [
    (Story) => (
      <MantineProvider>
        <SimpleGrid cols={4} spacing="sm" className="p-6">
          <Story />
        </SimpleGrid>
      </MantineProvider>
    ),
  ],
  render: () => (
    <>
      <StatCard icon={<HiOutlineClock size={20} />}       label="Duration"    value="4m 32s"    color="violet" index={0} />
      <StatCard icon={<HiOutlineCheckCircle size={20} />} label="Status"      value="Succeeded" color="teal"   index={1} />
      <StatCard icon={<HiOutlineTag size={20} />}         label="Play"        value="deploy-app" color="blue"  index={2} />
      <StatCard icon={<HiOutlineUser size={20} />}        label="Triggered by" value="pierre"   color="indigo" index={3} />
    </>
  ),
};
