import type { Meta, StoryObj } from '@storybook/react';
import { FormSection } from '@/components/ui/forms/FormSection';
import { MantineProvider, TextInput, Select } from '@mantine/core';
import '@mantine/core/styles.css';
import { HiOutlineServer, HiOutlineGlobeAlt, HiOutlineKey } from 'react-icons/hi';

const meta: Meta<typeof FormSection> = {
  title: 'Shared/FormSection',
  component: FormSection,
  decorators: [
    (Story) => (
      <MantineProvider>
        <div style={{ maxWidth: 600, padding: 24 }}>
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof FormSection>;

export const Default: Story = {
  args: {
    title: 'Host Information',
    icon: <HiOutlineServer size={20} />,
    children: (
      <>
        <TextInput label="Name" placeholder="Host name" />
        <TextInput label="Description" placeholder="Host description" />
      </>
    ),
  },
};

export const SecondaryGradient: Story = {
  args: {
    title: 'Connection Details',
    icon: <HiOutlineGlobeAlt size={20} />,
    iconClassName: 'text-blue-600 dark:text-blue-400',
    gradient: FormSection.SECONDARY_GRADIENT,
    children: (
      <>
        <TextInput label="Hostname" placeholder="example.com" />
        <TextInput label="IP Address" placeholder="192.168.1.1" />
        <Select label="Credential" placeholder="Pick credential" data={['ssh-key-1', 'ssh-key-2']} />
      </>
    ),
  },
};

export const WithSensitiveFields: Story = {
  args: {
    title: 'Authentication',
    icon: <HiOutlineKey size={20} />,
    iconClassName: 'text-amber-600 dark:text-amber-400',
    gradient: 'bg-gradient-to-br from-amber-50 to-orange-50 dark:from-gray-800 dark:to-gray-900',
    children: (
      <>
        <TextInput label="Username" placeholder="admin" />
        <TextInput label="Token" placeholder="ghp_xxx" type="password" />
      </>
    ),
  },
};
