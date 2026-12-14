/**
 * CallToAction Component Stories
 * Dynamic stories for the hero/CTA section
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Button, Title, Text, Container, Group, Paper, Stack } from "@mantine/core";
import '@mantine/core/styles.css';

interface CTAProps {
  headline?: string;
  subheadline?: string;
  description?: string;
  primaryButton?: string;
  secondaryButton?: string;
  variant?: 'default' | 'centered' | 'minimal' | 'gradient';
}

// Mock CTA Component
const MockCallToAction = ({
  headline = 'Boost your productivity.',
  subheadline = 'Start using Tauto today.',
  description = 'Automate your infrastructure with powerful Ansible playbooks. Deploy faster, scale easier.',
  primaryButton = 'Get started',
  secondaryButton = 'Learn more',
  variant = 'default',
}: CTAProps) => {
  if (variant === 'centered') {
    return (
      <div className="bg-gradient-to-br from-violet-600 to-brand-700 py-24">
        <Container size="md">
          <Stack align="center" gap="xl">
            <Title order={1} ta="center" className="text-white">
              {headline}
              <br />
              <span className="text-violet-200">{subheadline}</span>
            </Title>
            <Text size="lg" ta="center" className="text-violet-100 max-w-xl">
              {description}
            </Text>
            <Group gap="md">
              <Button size="lg" variant="white" color="violet">
                {primaryButton}
              </Button>
              <Button size="lg" variant="outline" color="white">
                {secondaryButton} →
              </Button>
            </Group>
          </Stack>
        </Container>
      </div>
    );
  }

  if (variant === 'minimal') {
    return (
      <div className="bg-white dark:bg-gray-900 py-16">
        <Container size="lg">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div>
              <Title order={2}>{headline}</Title>
              <Text c="dimmed" mt="sm">{description}</Text>
            </div>
            <Group gap="md">
              <Button variant="gradient" gradient={{ from: 'violet', to: 'purple' }}>
                {primaryButton}
              </Button>
              <Button variant="outline" color="violet">
                {secondaryButton}
              </Button>
            </Group>
          </div>
        </Container>
      </div>
    );
  }

  if (variant === 'gradient') {
    return (
      <div className="relative overflow-hidden bg-gray-900 py-24">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-900/50 to-brand-700/50" />
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgb(var(--color-brand-500-rgb) / 0.3) 0%, transparent 70%)',
          }}
        />
        <Container size="lg" className="relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Title order={1} className="text-white text-4xl lg:text-5xl">
                {headline}
                <br />
                <span className="text-violet-400">{subheadline}</span>
              </Title>
              <Text size="lg" className="text-gray-300 mt-6">
                {description}
              </Text>
              <Group gap="md" mt="xl">
                <Button size="lg" variant="white" color="dark">
                  {primaryButton}
                </Button>
                <Button size="lg" variant="subtle" color="gray" className="text-white">
                  {secondaryButton} →
                </Button>
              </Group>
            </div>
            <Paper 
              p="xl" 
              radius="lg" 
              className="bg-white/5 border border-white/10 backdrop-blur"
            >
              <div className="h-64 flex items-center justify-center text-gray-500">
                [Product Screenshot]
              </div>
            </Paper>
          </div>
        </Container>
      </div>
    );
  }

  // Default variant
  return (
    <div className="bg-white dark:bg-gray-900 py-12">
      <Container size="lg">
        <Paper 
          p="xl" 
          radius="lg" 
          className="bg-gradient-to-br from-gray-900 to-gray-800 overflow-hidden"
        >
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <Title order={1} className="text-white">
                {headline}
                <br />
                {subheadline}
              </Title>
              <Text className="text-gray-300 mt-4">
                {description}
              </Text>
              <Group gap="md" mt="xl">
                <Button variant="white" color="dark">
                  {primaryButton}
                </Button>
                <Button variant="subtle" className="text-white hover:text-violet-300">
                  {secondaryButton} →
                </Button>
              </Group>
            </div>
            <div className="hidden lg:block">
              <Paper p="md" className="bg-white/5 rounded-lg">
                <div className="h-48 flex items-center justify-center text-gray-500">
                  [App Screenshot]
                </div>
              </Paper>
            </div>
          </div>
        </Paper>
      </Container>
    </div>
  );
};

const meta: Meta<typeof MockCallToAction> = {
  title: 'Home/CallToAction',
  component: MockCallToAction,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Story />
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Call to action / hero section component for landing pages.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    headline: {
      control: 'text',
      description: 'Main headline text',
    },
    subheadline: {
      control: 'text',
      description: 'Secondary headline text',
    },
    description: {
      control: 'text',
      description: 'Supporting description text',
    },
    primaryButton: {
      control: 'text',
      description: 'Primary button label',
    },
    secondaryButton: {
      control: 'text',
      description: 'Secondary button label',
    },
    variant: {
      control: 'select',
      options: ['default', 'centered', 'minimal', 'gradient'],
      description: 'Visual variant of the CTA',
    },
  },
};

export default meta;
type Story = StoryObj<typeof MockCallToAction>;

// Default
export const Default: Story = {
  args: {
    headline: 'Boost your productivity.',
    subheadline: 'Start using Tauto today.',
    description: 'Automate your infrastructure with powerful Ansible playbooks.',
    primaryButton: 'Get started',
    secondaryButton: 'Learn more',
    variant: 'default',
  },
};

// Centered variant
export const Centered: Story = {
  args: {
    ...Default.args,
    variant: 'centered',
  },
};

// Minimal variant
export const Minimal: Story = {
  args: {
    ...Default.args,
    variant: 'minimal',
  },
};

// Gradient variant
export const Gradient: Story = {
  args: {
    ...Default.args,
    variant: 'gradient',
  },
};

// Custom copy
export const CustomCopy: Story = {
  args: {
    headline: 'Infrastructure as Code',
    subheadline: 'Made Simple.',
    description: 'Deploy, configure, and manage your servers with ease. No complex scripts required.',
    primaryButton: 'Start Free Trial',
    secondaryButton: 'Watch Demo',
    variant: 'gradient',
  },
};

// Enterprise focus
export const Enterprise: Story = {
  args: {
    headline: 'Enterprise-Ready',
    subheadline: 'Automation Platform',
    description: 'Trusted by Fortune 500 companies. SOC 2 compliant. 99.9% uptime SLA.',
    primaryButton: 'Contact Sales',
    secondaryButton: 'View Case Studies',
    variant: 'centered',
  },
};

// All variants
export const AllVariants: Story = {
  render: () => (
    <div className="space-y-8">
      <MockCallToAction variant="default" />
      <MockCallToAction variant="centered" />
      <MockCallToAction variant="minimal" />
      <MockCallToAction variant="gradient" />
    </div>
  ),
};
