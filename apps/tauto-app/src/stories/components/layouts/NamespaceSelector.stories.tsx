/**
 * Namespace Selector Stories
 * Dynamic stories for the namespace switching component
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Paper, Container, Text, Stack, Divider, Badge } from "@mantine/core";
import '@mantine/core/styles.css';
import { useState, useCallback, useMemo } from 'react';
import { HiOutlineOfficeBuilding, HiOutlinePlus, HiOutlineCog } from 'react-icons/hi';

interface NamespaceSelectorProps {
  namespaces: string[];
  currentNamespace: string;
  showShortcuts?: boolean;
  showActiveIndicator?: boolean;
  onNamespaceChange?: (namespace: string) => void;
}

// Mock Namespace Selector
const MockNamespaceSelector = ({
  namespaces,
  currentNamespace,
  showShortcuts = true,
  showActiveIndicator = true,
  onNamespaceChange,
}: NamespaceSelectorProps) => {
  const [selected, setSelected] = useState(currentNamespace);

  const handleChange = useCallback((namespace: string) => {
    if (namespace === selected) return;
    setSelected(namespace);
    onNamespaceChange?.(namespace);
  }, [selected, onNamespaceChange]);

  const sortedNamespaces = useMemo(() => [
    selected,
    ...namespaces.filter((ns) => ns !== selected).sort(),
  ], [namespaces, selected]);

  if (namespaces.length <= 1) {
    return (
      <div className="px-3 py-2 text-sm text-gray-500">
        Only one namespace available
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-1.5 px-3 py-1.5 overflow-x-auto scrollbar-hide">
        {sortedNamespaces.map((namespace, index) => {
          const isActive = namespace === selected;
          const shortcutKey = showShortcuts && index < 9 ? `Ctrl+${index + 1}` : null;

          return (
            <button
              key={namespace}
              onClick={() => handleChange(namespace)}
              disabled={isActive}
              title={
                isActive
                  ? "Current workspace"
                  : `Switch to ${namespace}${shortcutKey ? ` (Press Ctrl+${index + 1})` : ""}`
              }
              className={`
                group relative flex items-center gap-1.5 px-2.5 py-1 rounded-md
                text-xs font-medium whitespace-nowrap
                transition-all duration-150 ease-in-out
                ${isActive
                  ? "bg-violet-600 text-white cursor-default"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-800 cursor-pointer"
                }
                border ${isActive
                  ? "border-violet-500"
                  : "border-gray-200 hover:border-gray-300"
                }
              `}
            >
              <HiOutlineOfficeBuilding
                className={`w-3 h-3 ${isActive ? "text-white" : "text-gray-500 group-hover:text-gray-700"}`}
              />
              <span className="text-xs">{namespace}</span>

              {shortcutKey && (
                <span
                  className={`
                    px-1 py-0.5 rounded text-[10px] font-mono leading-none
                    ${isActive
                      ? "bg-violet-700/60 text-violet-200"
                      : "bg-gray-200 text-gray-500 group-hover:bg-gray-300 group-hover:text-gray-700"
                    }
                  `}
                >
                  {shortcutKey}
                </span>
              )}

              {showActiveIndicator && isActive && (
                <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      <Divider />
    </div>
  );
};

// Extended Namespace Selector with management options
const ExtendedNamespaceSelector = ({
  namespaces,
  currentNamespace,
}: {
  namespaces: string[];
  currentNamespace: string;
}) => {
  const [selected, setSelected] = useState(currentNamespace);

  return (
    <div>
      <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border-b">
        <div className="flex items-center gap-1.5 flex-1 overflow-x-auto">
          {namespaces.map((namespace, index) => {
            const isActive = namespace === selected;
            return (
              <button
                key={namespace}
                onClick={() => setSelected(namespace)}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                  text-xs font-medium whitespace-nowrap transition-all
                  ${isActive
                    ? "bg-violet-600 text-white shadow-md"
                    : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
                  }
                `}
              >
                <HiOutlineOfficeBuilding className="w-3.5 h-3.5" />
                <span>{namespace}</span>
                {isActive && (
                  <Badge size="xs" color="green" variant="filled" className="ml-1">
                    Active
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1 border-l pl-2 ml-2">
          <button className="p-1.5 rounded-md hover:bg-gray-200 text-gray-500 hover:text-gray-700 transition-colors">
            <HiOutlinePlus className="w-4 h-4" />
          </button>
          <button className="p-1.5 rounded-md hover:bg-gray-200 text-gray-500 hover:text-gray-700 transition-colors">
            <HiOutlineCog className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Dropdown Namespace Selector
const DropdownNamespaceSelector = ({
  namespaces,
  currentNamespace,
}: {
  namespaces: string[];
  currentNamespace: string;
}) => {
  const [selected, setSelected] = useState(currentNamespace);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-white border rounded-lg hover:bg-gray-50 transition-colors w-48"
      >
        <HiOutlineOfficeBuilding className="w-4 h-4 text-violet-600" />
        <span className="flex-1 text-left text-sm font-medium">{selected}</span>
        <svg className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-48 bg-white border rounded-lg shadow-lg z-50 py-1">
          {namespaces.map((namespace) => (
            <button
              key={namespace}
              onClick={() => {
                setSelected(namespace);
                setIsOpen(false);
              }}
              className={`
                w-full flex items-center gap-2 px-3 py-2 text-sm text-left
                ${namespace === selected
                  ? 'bg-violet-50 text-violet-700'
                  : 'hover:bg-gray-50 text-gray-700'
                }
              `}
            >
              <HiOutlineOfficeBuilding className="w-4 h-4" />
              <span className="flex-1">{namespace}</span>
              {namespace === selected && (
                <span className="w-2 h-2 rounded-full bg-green-500" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// Interactive Demo
const InteractiveDemo = () => {
  const [selected, setSelected] = useState('admin');
  const namespaces = ['admin', 'production', 'staging', 'development', 'testing'];

  return (
    <Container size="lg" className="py-4">
      <Stack gap="md">
        <Paper p="md" withBorder>
          <Text fw={600} mb="sm">Selected Namespace: <Badge color="violet">{selected}</Badge></Text>
          <MockNamespaceSelector
            namespaces={namespaces}
            currentNamespace={selected}
            onNamespaceChange={setSelected}
          />
        </Paper>
        <Text size="sm" c="dimmed">
          Click a namespace button or use keyboard shortcuts (Ctrl+1 through Ctrl+9) to switch.
        </Text>
      </Stack>
    </Container>
  );
};

const meta: Meta<typeof MockNamespaceSelector> = {
  title: 'Layouts/NamespaceSelector',
  component: MockNamespaceSelector,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Paper withBorder className="max-w-2xl mx-auto mt-4">
          <Story />
        </Paper>
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Namespace selector for switching between different workspaces/namespaces with keyboard shortcuts.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    namespaces: {
      control: 'object',
      description: 'List of available namespaces',
    },
    currentNamespace: {
      control: 'text',
      description: 'Currently selected namespace',
    },
    showShortcuts: {
      control: 'boolean',
      description: 'Show keyboard shortcuts',
    },
    showActiveIndicator: {
      control: 'boolean',
      description: 'Show active indicator animation',
    },
  },
};

export default meta;
type Story = StoryObj<typeof MockNamespaceSelector>;

// Default with 3 namespaces
export const Default: Story = {
  args: {
    namespaces: ['admin', 'production', 'staging'],
    currentNamespace: 'admin',
    showShortcuts: true,
    showActiveIndicator: true,
  },
};

// Many namespaces
export const ManyNamespaces: Story = {
  args: {
    namespaces: ['admin', 'production', 'staging', 'development', 'testing', 'qa', 'demo', 'sandbox', 'preview'],
    currentNamespace: 'admin',
    showShortcuts: true,
    showActiveIndicator: true,
  },
};

// Without shortcuts
export const WithoutShortcuts: Story = {
  args: {
    namespaces: ['admin', 'production', 'staging'],
    currentNamespace: 'production',
    showShortcuts: false,
    showActiveIndicator: true,
  },
};

// Without active indicator
export const WithoutActiveIndicator: Story = {
  args: {
    namespaces: ['admin', 'production', 'staging'],
    currentNamespace: 'admin',
    showShortcuts: true,
    showActiveIndicator: false,
  },
};

// Single namespace (hidden)
export const SingleNamespace: Story = {
  args: {
    namespaces: ['admin'],
    currentNamespace: 'admin',
  },
};

// Two namespaces
export const TwoNamespaces: Story = {
  args: {
    namespaces: ['admin', 'production'],
    currentNamespace: 'admin',
    showShortcuts: true,
    showActiveIndicator: true,
  },
};

// Extended with management
export const ExtendedWithManagement: Story = {
  render: () => (
    <MantineProvider>
      <Paper withBorder className="max-w-2xl mx-auto">
        <ExtendedNamespaceSelector
          namespaces={['admin', 'production', 'staging', 'development']}
          currentNamespace="admin"
        />
      </Paper>
    </MantineProvider>
  ),
};

// Dropdown variant
export const DropdownVariant: Story = {
  render: () => (
    <MantineProvider>
      <Container className="py-8">
        <DropdownNamespaceSelector
          namespaces={['admin', 'production', 'staging', 'development']}
          currentNamespace="admin"
        />
      </Container>
    </MantineProvider>
  ),
};

// Interactive
export const Interactive: Story = {
  render: () => (
    <MantineProvider>
      <InteractiveDemo />
    </MantineProvider>
  ),
};

// All variants showcase
export const AllVariants: Story = {
  render: () => (
    <MantineProvider>
      <Container size="lg" className="py-8">
        <Stack gap="xl">
          <div>
            <Text fw={600} mb="sm">Tab Style (Default)</Text>
            <Paper withBorder>
              <MockNamespaceSelector
                namespaces={['admin', 'production', 'staging']}
                currentNamespace="admin"
              />
            </Paper>
          </div>
          
          <div>
            <Text fw={600} mb="sm">Extended with Actions</Text>
            <Paper withBorder>
              <ExtendedNamespaceSelector
                namespaces={['admin', 'production', 'staging']}
                currentNamespace="admin"
              />
            </Paper>
          </div>
          
          <div>
            <Text fw={600} mb="sm">Dropdown Style</Text>
            <DropdownNamespaceSelector
              namespaces={['admin', 'production', 'staging']}
              currentNamespace="admin"
            />
          </div>
          
          <div>
            <Text fw={600} mb="sm">Many Namespaces (Scrollable)</Text>
            <Paper withBorder className="max-w-md">
              <MockNamespaceSelector
                namespaces={['admin', 'production', 'staging', 'development', 'testing', 'qa', 'demo']}
                currentNamespace="admin"
              />
            </Paper>
          </div>
        </Stack>
      </Container>
    </MantineProvider>
  ),
};
