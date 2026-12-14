/**
 * YAML Code Window Stories
 * Dynamic stories for the YAML editor component used in environment configuration
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Paper, Container, Stack, Text, Group, Badge, Button, ActionIcon, Tooltip, Divider } from "@mantine/core";
import '@mantine/core/styles.css';
import { useState, useCallback } from 'react';
import { 
  HiCheck, 
  HiExclamation, 
  HiOutlineDocumentText, 
  HiOutlineCode, 
  HiOutlineClipboard, 
  HiOutlineTrash,
  HiOutlineArrowsExpand,
  HiOutlineRefresh,
  HiOutlineDownload,
  HiOutlineUpload
} from 'react-icons/hi';

interface EditorProps {
  value?: string;
  placeholder?: string;
  error?: string | null;
  wrapLines?: boolean;
  readOnly?: boolean;
  minHeight?: string;
  showToolbar?: boolean;
  showStatusBar?: boolean;
  onChange?: (value: string) => void;
}

// Sample YAML content
const SAMPLE_YAML = {
  basic: `# Basic host configuration
hosts:
  - name: web-server
    ip: 10.0.0.12`,
  
  full: `# Ansible environment configuration
hosts:
  - name: web-server-1
    ip: 10.0.0.12
    port: 22
    labels:
      tier: frontend
      env: production
  - name: web-server-2
    ip: 10.0.0.13
    port: 22
    labels:
      tier: frontend
      env: production
  - name: db-server
    ip: 10.0.0.20
    port: 22
    labels:
      tier: database
      env: production

variables:
  ansible_user: ubuntu
  ansible_ssh_private_key_file: ~/.ssh/id_rsa
  enable_health_checks: true
  max_retries: 3
  timeout: 30`,

  invalid: `# Invalid YAML example
hosts:
  - name: web-server
    ip: 10.0.0.12
      invalid: indentation  # Error: bad indentation
  labels:
    tier: frontend`,

  kubernetes: `# Kubernetes-style configuration
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
  namespace: production
  labels:
    app: my-app
    version: "1.0"
data:
  DATABASE_URL: "postgresql://db:5432/app"
  REDIS_URL: "redis://cache:6379"
  LOG_LEVEL: "info"
  ENABLE_METRICS: "true"`,
};

// Mock YAML Editor
const MockYamlEditor = ({
  value = '',
  placeholder = '# Enter YAML here...',
  error = null,
  wrapLines = false,
  readOnly = false,
  minHeight = '220px',
  showToolbar = true,
  showStatusBar = true,
  onChange,
}: EditorProps) => {
  const [localValue, setLocalValue] = useState(value);
  const [copied, setCopied] = useState(false);

  const handleChange = useCallback((newValue: string) => {
    setLocalValue(newValue);
    onChange?.(newValue);
  }, [onChange]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(localValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [localValue]);

  const lineCount = localValue.split('\n').length;
  const statusColor = error ? 'red' : localValue.trim() ? 'green' : 'gray';
  const statusLabel = error ? 'Invalid YAML' : localValue.trim() ? 'Valid YAML' : 'Awaiting Input';

  return (
    <div className="flex flex-col gap-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Group gap="xs">
          <Text size="sm" fw={600} className="text-gray-700">
            Environment Configuration
          </Text>
          <Badge 
            variant="light" 
            color={statusColor}
            size="sm"
            leftSection={error ? <HiExclamation size={12} /> : <HiCheck size={12} />}
          >
            {statusLabel}
          </Badge>
        </Group>
      </div>

      {/* Editor Container */}
      <div className={`
        rounded-lg overflow-hidden border transition-all duration-200 flex flex-col bg-white
        ${error 
          ? 'border-red-300 shadow-[0_0_0_1px_rgba(239,68,68,0.2)]' 
          : 'border-gray-200 shadow-sm hover:border-violet-300'
        }
      `}>
        {/* Toolbar */}
        {showToolbar && (
          <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b border-gray-200">
            <Group gap="xs">
              <HiOutlineCode className="text-gray-500" />
              <Text size="xs" c="dimmed" fw={500}>YAML Editor</Text>
            </Group>
            <Group gap="xs">
              <Tooltip label={wrapLines ? 'Disable wrap' : 'Enable wrap'}>
                <ActionIcon variant="subtle" size="sm" color="gray">
                  <HiOutlineDocumentText size={14} />
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Format">
                <ActionIcon variant="subtle" size="sm" color="gray">
                  <HiOutlineRefresh size={14} />
                </ActionIcon>
              </Tooltip>
              <Tooltip label={copied ? 'Copied!' : 'Copy'}>
                <ActionIcon variant="subtle" size="sm" color={copied ? 'green' : 'gray'} onClick={handleCopy}>
                  {copied ? <HiCheck size={14} /> : <HiOutlineClipboard size={14} />}
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Upload">
                <ActionIcon variant="subtle" size="sm" color="gray">
                  <HiOutlineUpload size={14} />
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Download">
                <ActionIcon variant="subtle" size="sm" color="gray">
                  <HiOutlineDownload size={14} />
                </ActionIcon>
              </Tooltip>
              <Divider orientation="vertical" />
              <Tooltip label="Clear">
                <ActionIcon variant="subtle" size="sm" color="red">
                  <HiOutlineTrash size={14} />
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Fullscreen">
                <ActionIcon variant="subtle" size="sm" color="gray">
                  <HiOutlineArrowsExpand size={14} />
                </ActionIcon>
              </Tooltip>
            </Group>
          </div>
        )}

        {/* Editor */}
        <div 
          className="relative group flex-1"
          style={{ minHeight }}
        >
          <textarea
            value={localValue}
            placeholder={placeholder}
            onChange={(e) => handleChange(e.target.value)}
            readOnly={readOnly}
            className={`
              w-full h-full p-3 font-mono text-sm resize-y
              bg-white border-none outline-none
              ${wrapLines ? 'whitespace-pre-wrap' : 'whitespace-pre overflow-x-auto'}
              ${readOnly ? 'bg-gray-50 cursor-not-allowed' : ''}
            `}
            style={{ minHeight }}
            spellCheck={false}
          />
        </div>

        {/* Status Bar */}
        {showStatusBar && (
          <div className="flex items-center justify-between px-3 py-1.5 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
            <span>Lines: {lineCount}</span>
            <span>YAML</span>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <Paper p="xs" className="bg-red-50 border border-red-200 rounded-md">
          <Group gap="xs">
            <HiExclamation className="text-red-500" />
            <Text size="xs" c="red">{error}</Text>
          </Group>
        </Paper>
      )}
    </div>
  );
};

// Interactive Editor Demo
const InteractiveEditor = () => {
  const [value, setValue] = useState(SAMPLE_YAML.basic);
  const [error, setError] = useState<string | null>(null);

  const handleChange = useCallback((newValue: string) => {
    setValue(newValue);
    // Basic validation simulation
    try {
      if (newValue.includes('  invalid:')) {
        setError('YAMLException: bad indentation of a mapping entry at line 5');
      } else {
        setError(null);
      }
    } catch {
      setError('Invalid YAML syntax');
    }
  }, []);

  const loadSample = (sample: keyof typeof SAMPLE_YAML) => {
    setValue(SAMPLE_YAML[sample]);
    if (sample === 'invalid') {
      setError('YAMLException: bad indentation of a mapping entry at line 5');
    } else {
      setError(null);
    }
  };

  return (
    <Container size="md">
      <Stack gap="md">
        <Group>
          <Button size="xs" variant="light" onClick={() => loadSample('basic')}>Basic</Button>
          <Button size="xs" variant="light" onClick={() => loadSample('full')}>Full Config</Button>
          <Button size="xs" variant="light" onClick={() => loadSample('kubernetes')}>Kubernetes</Button>
          <Button size="xs" variant="light" color="red" onClick={() => loadSample('invalid')}>Invalid</Button>
        </Group>
        <MockYamlEditor
          value={value}
          error={error}
          onChange={handleChange}
        />
      </Stack>
    </Container>
  );
};

const meta: Meta<typeof MockYamlEditor> = {
  title: 'Core/Inputs/YamlCodeWindow',
  component: MockYamlEditor,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Container size="md" className="py-4">
          <Story />
        </Container>
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'A YAML code editor with syntax validation, formatting, and fullscreen support.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    value: {
      control: 'text',
      description: 'Initial YAML content',
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text when empty',
    },
    error: {
      control: 'text',
      description: 'Error message to display',
    },
    wrapLines: {
      control: 'boolean',
      description: 'Whether to wrap long lines',
    },
    readOnly: {
      control: 'boolean',
      description: 'Whether the editor is read-only',
    },
    minHeight: {
      control: 'text',
      description: 'Minimum height of the editor',
    },
    showToolbar: {
      control: 'boolean',
      description: 'Whether to show the toolbar',
    },
    showStatusBar: {
      control: 'boolean',
      description: 'Whether to show the status bar',
    },
  },
};

export default meta;
type Story = StoryObj<typeof MockYamlEditor>;

// Default empty editor
export const Default: Story = {
  args: {
    value: '',
    placeholder: '# Enter your YAML configuration here...',
    error: null,
    wrapLines: false,
    readOnly: false,
    showToolbar: true,
    showStatusBar: true,
  },
};

// With content
export const WithContent: Story = {
  args: {
    value: SAMPLE_YAML.basic,
    error: null,
    showToolbar: true,
    showStatusBar: true,
  },
};

// Full configuration
export const FullConfiguration: Story = {
  args: {
    value: SAMPLE_YAML.full,
    error: null,
    minHeight: '400px',
    showToolbar: true,
    showStatusBar: true,
  },
};

// With validation error
export const WithError: Story = {
  args: {
    value: SAMPLE_YAML.invalid,
    error: 'YAMLException: bad indentation of a mapping entry at line 5',
    showToolbar: true,
    showStatusBar: true,
  },
};

// Read only
export const ReadOnly: Story = {
  args: {
    value: SAMPLE_YAML.kubernetes,
    readOnly: true,
    showToolbar: true,
    showStatusBar: true,
  },
};

// Minimal (no toolbar/status)
export const Minimal: Story = {
  args: {
    value: SAMPLE_YAML.basic,
    showToolbar: false,
    showStatusBar: false,
    minHeight: '150px',
  },
};

// With line wrap
export const WithLineWrap: Story = {
  args: {
    value: SAMPLE_YAML.full,
    wrapLines: true,
    showToolbar: true,
    showStatusBar: true,
  },
};

// Interactive demo
export const Interactive: Story = {
  render: () => (
    <MantineProvider>
      <InteractiveEditor />
    </MantineProvider>
  ),
};

// Multiple editors comparison
export const EditorStates: Story = {
  render: () => (
    <MantineProvider>
      <Container size="lg">
        <Stack gap="xl">
          <div>
            <Text fw={600} mb="sm">Empty State</Text>
            <MockYamlEditor value="" placeholder="# Start typing..." />
          </div>
          <div>
            <Text fw={600} mb="sm">Valid YAML</Text>
            <MockYamlEditor value={SAMPLE_YAML.basic} />
          </div>
          <div>
            <Text fw={600} mb="sm">With Error</Text>
            <MockYamlEditor 
              value={SAMPLE_YAML.invalid} 
              error="YAMLException: bad indentation at line 5"
            />
          </div>
          <div>
            <Text fw={600} mb="sm">Read Only</Text>
            <MockYamlEditor value={SAMPLE_YAML.kubernetes} readOnly />
          </div>
        </Stack>
      </Container>
    </MantineProvider>
  ),
};
