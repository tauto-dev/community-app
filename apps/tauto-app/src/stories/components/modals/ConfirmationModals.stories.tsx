/* eslint-disable react-hooks/rules-of-hooks */
/**
 * Modal Components Stories
 * Stories for Delete and Cancel confirmation modals
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Button, Paper, Stack, Text, Group, Modal } from '@mantine/core';
import { ModalsProvider, modals } from '@mantine/modals';
import '@mantine/core/styles.css';
import { HiOutlineTrash, HiOutlineXCircle, HiOutlineExclamationCircle } from 'react-icons/hi';
import { useState } from 'react';

// Mock Delete Modal Component
const MockDeleteModal = ({ 
  entityName = 'item',
  entityType = 'resource',
  isOpen = false,
  onClose = () => {},
  onConfirm = () => {},
}: {
  entityName?: string;
  entityType?: string;
  isOpen?: boolean;
  onClose?: () => void;
  onConfirm?: () => void;
}) => (
  <Modal 
    opened={isOpen} 
    onClose={onClose} 
    title={`Delete ${entityType}`}
    centered
  >
    <Stack gap="md">
      <Group gap="md">
        <HiOutlineExclamationCircle size={24} className="text-red-500" />
        <Text size="sm">
          Are you sure you want to delete <b>{entityName}</b>?
        </Text>
      </Group>
      <Group justify="flex-end" gap="md">
        <Button variant="subtle" onClick={onClose}>
          No, keep it
        </Button>
        <Button color="red" onClick={onConfirm}>
          Delete
        </Button>
      </Group>
    </Stack>
  </Modal>
);

// Mock Cancel Modal Component
const MockCancelModal = ({
  runName = 'run-001',
  isOpen = false,
  onClose = () => {},
  onConfirm = () => {},
}: {
  runName?: string;
  isOpen?: boolean;
  onClose?: () => void;
  onConfirm?: () => void;
}) => (
  <Modal 
    opened={isOpen} 
    onClose={onClose} 
    title={`Cancel ${runName}`}
    centered
  >
    <Stack gap="md">
      <Group gap="md">
        <HiOutlineXCircle size={24} className="text-orange-500" />
        <Text size="sm">
          Are you sure you want to cancel <b>{runName}</b>?
        </Text>
      </Group>
      <Group justify="flex-end" gap="md">
        <Button variant="subtle" onClick={onClose}>
          No, continue running
        </Button>
        <Button color="orange" onClick={onConfirm}>
          Cancel Run
        </Button>
      </Group>
    </Stack>
  </Modal>
);

// Interactive Delete Modal Demo
const InteractiveDeleteDemo = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <>
      <Button 
        color="red" 
        leftSection={<HiOutlineTrash size={16} />}
        onClick={() => setIsOpen(true)}
      >
        Delete Project
      </Button>
      <MockDeleteModal 
        entityName="my-awesome-project"
        entityType="project"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={() => {
          alert('Project deleted!');
          setIsOpen(false);
        }}
      />
    </>
  );
};

// Interactive Cancel Modal Demo
const InteractiveCancelDemo = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <>
      <Button 
        color="orange"
        leftSection={<HiOutlineXCircle size={16} />}
        onClick={() => setIsOpen(true)}
      >
        Cancel Run
      </Button>
      <MockCancelModal 
        runName="deployment-run-042"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={() => {
          alert('Run cancelled!');
          setIsOpen(false);
        }}
      />
    </>
  );
};

// Mantine Modals Provider Demo
const MantineModalsDemo = () => {
  const openDeleteModal = () => modals.openConfirmModal({
    title: 'Delete resource',
    centered: true,
    children: (
      <Text size="sm">
        Are you sure you want to delete <b>my-credential</b>? This action cannot be undone.
      </Text>
    ),
    labels: { confirm: 'Delete', cancel: "No, don't delete it" },
    confirmProps: { color: 'red' },
    onConfirm: () => alert('Deleted!'),
  });

  const openCancelModal = () => modals.openConfirmModal({
    title: 'Cancel execution',
    centered: true,
    children: (
      <Text size="sm">
        Are you sure you want to cancel <b>playbook-run-123</b>?
      </Text>
    ),
    labels: { confirm: 'Cancel Run', cancel: 'Continue' },
    confirmProps: { color: 'orange' },
    onConfirm: () => alert('Cancelled!'),
  });

  return (
    <Group gap="md">
      <Button color="red" onClick={openDeleteModal}>Open Delete Modal</Button>
      <Button color="orange" onClick={openCancelModal}>Open Cancel Modal</Button>
    </Group>
  );
};

const meta: Meta = {
  title: 'Core/Modals/ConfirmationModals',
  decorators: [
    (Story) => (
      <MantineProvider>
        <ModalsProvider>
          <Paper p="xl" withBorder>
            <Story />
          </Paper>
        </ModalsProvider>
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Confirmation modals for delete and cancel operations. Uses @mantine/modals for consistent modal management.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

// Delete Modal Stories
export const DeleteModalInteractive: Story = {
  render: () => <InteractiveDeleteDemo />,
};

export const DeleteProject: Story = {
  render: () => {
    const [isOpen, setIsOpen] = useState(true);
    return (
      <MockDeleteModal 
        entityName="production-deployment"
        entityType="project"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
      />
    );
  },
};

export const DeleteCredential: Story = {
  render: () => {
    const [isOpen, setIsOpen] = useState(true);
    return (
      <MockDeleteModal 
        entityName="aws-prod-credentials"
        entityType="credential"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
      />
    );
  },
};

export const DeleteHost: Story = {
  render: () => {
    const [isOpen, setIsOpen] = useState(true);
    return (
      <MockDeleteModal 
        entityName="web-server-01"
        entityType="host"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
      />
    );
  },
};

export const DeleteInventory: Story = {
  render: () => {
    const [isOpen, setIsOpen] = useState(true);
    return (
      <MockDeleteModal 
        entityName="staging-inventory"
        entityType="inventory"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
      />
    );
  },
};

// Cancel Modal Stories
export const CancelModalInteractive: Story = {
  render: () => <InteractiveCancelDemo />,
};

export const CancelPlaybookRun: Story = {
  render: () => {
    const [isOpen, setIsOpen] = useState(true);
    return (
      <MockCancelModal 
        runName="deploy-to-production-run-042"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
      />
    );
  },
};

// Mantine Modals Integration
export const MantineModalsIntegration: Story = {
  render: () => <MantineModalsDemo />,
};

// All Modal Types
export const AllModalTypes: Story = {
  render: () => (
    <Stack gap="lg">
      <div>
        <Text fw={600} mb="md">Delete Operations</Text>
        <Group gap="md">
          <InteractiveDeleteDemo />
        </Group>
      </div>
      <div>
        <Text fw={600} mb="md">Cancel Operations</Text>
        <Group gap="md">
          <InteractiveCancelDemo />
        </Group>
      </div>
      <div>
        <Text fw={600} mb="md">Mantine Modals Provider</Text>
        <MantineModalsDemo />
      </div>
    </Stack>
  ),
};

// Contextual Delete Buttons
export const ContextualDeleteButtons: Story = {
  render: () => {
    const entities = [
      { name: 'project-alpha', type: 'project', color: 'violet' },
      { name: 'ssh-key-prod', type: 'credential', color: 'blue' },
      { name: 'web-server-01', type: 'host', color: 'green' },
      { name: 'prod-inventory', type: 'inventory', color: 'orange' },
      { name: 'deploy-playbook', type: 'play', color: 'cyan' },
    ];

    return (
      <Stack gap="md">
        <Text fw={600}>Delete Buttons for Different Entities</Text>
        {entities.map((entity) => (
          <Group key={entity.name} justify="space-between" p="sm" className="bg-gray-50 dark:bg-gray-800 rounded-md">
            <div>
              <Text size="sm" fw={500}>{entity.name}</Text>
              <Text size="xs" c="dimmed">{entity.type}</Text>
            </div>
            <Button 
              size="xs"
              color="red"
              variant="light"
              leftSection={<HiOutlineTrash size={14} />}
              onClick={() => alert(`Delete ${entity.name}`)}
            >
              Delete
            </Button>
          </Group>
        ))}
      </Stack>
    );
  },
};
