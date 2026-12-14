/**
 * Newsletter Component Stories
 * Dynamic stories for the newsletter subscription section
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Button, Title, Text, TextInput, Container, Paper, Stack, Group, ThemeIcon } from "@mantine/core";
import '@mantine/core/styles.css';
import { HiOutlineCalendar, HiOutlineHand, HiOutlineMail, HiOutlineBell, HiOutlineSparkles } from 'react-icons/hi';
import { useState } from 'react';

interface NewsletterProps {
  title?: string;
  description?: string;
  buttonText?: string;
  features?: Array<{
    icon: React.ReactNode;
    title: string;
    description: string;
  }>;
  variant?: 'default' | 'simple' | 'withFeatures' | 'card';
}

// Mock Newsletter Component
const MockNewsletter = ({
  title = 'Subscribe to our newsletter.',
  description = 'Get the latest updates on automation best practices and new features.',
  buttonText = 'Subscribe',
  features = [
    {
      icon: <HiOutlineCalendar size={24} className="text-white" />,
      title: 'Weekly articles',
      description: 'Get insights on infrastructure automation delivered to your inbox.',
    },
    {
      icon: <HiOutlineHand size={24} className="text-white" />,
      title: 'No spam',
      description: 'We respect your inbox. Unsubscribe anytime with one click.',
    },
  ],
  variant = 'default',
}: NewsletterProps) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  if (variant === 'simple') {
    return (
      <div className="bg-gray-100 dark:bg-gray-800 py-12">
        <Container size="sm">
          <Stack align="center" gap="md">
            <Title order={3} ta="center">{title}</Title>
            <Text c="dimmed" ta="center">{description}</Text>
            <form onSubmit={handleSubmit} className="w-full max-w-md">
              <Group gap="sm">
                <TextInput
                  placeholder="Enter your email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  leftSection={<HiOutlineMail size={16} />}
                  className="flex-1"
                  required
                />
                <Button type="submit" variant="gradient" gradient={{ from: 'violet', to: 'purple' }}>
                  {submitted ? 'Subscribed!' : buttonText}
                </Button>
              </Group>
            </form>
          </Stack>
        </Container>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className="bg-white dark:bg-gray-900 py-16">
        <Container size="sm">
          <Paper 
            p="xl" 
            radius="lg" 
            className="bg-gradient-to-br from-violet-600 to-brand-700 text-center"
          >
            <ThemeIcon size="xl" radius="xl" variant="white" color="violet" className="mx-auto mb-4">
              <HiOutlineBell size={24} />
            </ThemeIcon>
            <Title order={3} className="text-white">{title}</Title>
            <Text className="text-violet-100 mt-2 mb-6">{description}</Text>
            <form onSubmit={handleSubmit} className="max-w-sm mx-auto">
              <Stack gap="sm">
                <TextInput
                  placeholder="Enter your email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  size="md"
                  required
                />
                <Button 
                  type="submit" 
                  variant="white" 
                  color="violet"
                  fullWidth
                  size="md"
                >
                  {submitted ? '✓ Subscribed!' : buttonText}
                </Button>
              </Stack>
            </form>
          </Paper>
        </Container>
      </div>
    );
  }

  if (variant === 'withFeatures') {
    return (
      <div className="bg-gray-900 py-16">
        <Container size="lg">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <Title order={2} className="text-white">{title}</Title>
              <Text className="text-gray-300 mt-4">{description}</Text>
              <form onSubmit={handleSubmit} className="mt-6">
                <Group gap="sm">
                  <TextInput
                    placeholder="Enter your email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1"
                    classNames={{ input: 'bg-white/5 border-white/10 text-white' }}
                    required
                  />
                  <Button 
                    type="submit" 
                    variant="gradient" 
                    gradient={{ from: 'violet', to: 'purple' }}
                  >
                    {submitted ? 'Subscribed!' : buttonText}
                  </Button>
                </Group>
              </form>
            </div>
            <div className="grid sm:grid-cols-2 gap-8">
              {features.map((feature, index) => (
                <div key={index}>
                  <ThemeIcon size="lg" radius="md" variant="light" color="violet" className="bg-white/5">
                    {feature.icon}
                  </ThemeIcon>
                  <Text fw={600} className="text-white mt-4">{feature.title}</Text>
                  <Text className="text-gray-400 mt-2">{feature.description}</Text>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </div>
    );
  }

  // Default variant
  return (
    <div className="bg-gray-900 py-16">
      <Container size="lg">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <Title order={2} className="text-white">{title}</Title>
            <Text className="text-gray-300 mt-4">{description}</Text>
            <form onSubmit={handleSubmit} className="mt-6 flex gap-4">
              <TextInput
                placeholder="Enter your email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1"
                classNames={{ input: 'bg-white/5 border-white/10 text-white' }}
                required
              />
              <Button 
                type="submit" 
                variant="gradient" 
                gradient={{ from: 'violet', to: 'purple' }}
              >
                {submitted ? 'Subscribed!' : buttonText}
              </Button>
            </form>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="flex flex-col">
                <ThemeIcon size="lg" radius="md" variant="light" color="violet" className="bg-white/5">
                  {feature.icon}
                </ThemeIcon>
                <Text fw={600} className="text-white mt-3">{feature.title}</Text>
                <Text size="sm" className="text-gray-400 mt-1">{feature.description}</Text>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
};

const meta: Meta<typeof MockNewsletter> = {
  title: 'Home/Newsletter',
  component: MockNewsletter,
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
        component: 'Newsletter subscription section with email input and feature highlights.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    title: {
      control: 'text',
      description: 'Section title',
    },
    description: {
      control: 'text',
      description: 'Section description',
    },
    buttonText: {
      control: 'text',
      description: 'Subscribe button text',
    },
    variant: {
      control: 'select',
      options: ['default', 'simple', 'withFeatures', 'card'],
      description: 'Visual variant',
    },
  },
};

export default meta;
type Story = StoryObj<typeof MockNewsletter>;

// Default
export const Default: Story = {
  args: {
    title: 'Subscribe to our newsletter.',
    description: 'Get the latest updates on automation best practices and new features.',
    buttonText: 'Subscribe',
    variant: 'default',
  },
};

// Simple variant
export const Simple: Story = {
  args: {
    ...Default.args,
    variant: 'simple',
  },
};

// With features
export const WithFeatures: Story = {
  args: {
    ...Default.args,
    variant: 'withFeatures',
  },
};

// Card variant
export const Card: Story = {
  args: {
    ...Default.args,
    variant: 'card',
  },
};

// Custom copy
export const CustomCopy: Story = {
  args: {
    title: 'Stay in the loop',
    description: 'Join 10,000+ DevOps engineers getting our weekly insights.',
    buttonText: 'Join now',
    variant: 'default',
  },
};

// Product updates
export const ProductUpdates: Story = {
  args: {
    title: 'Product updates',
    description: 'Be the first to know about new features and improvements.',
    buttonText: 'Notify me',
    variant: 'card',
    features: [
      {
        icon: <HiOutlineSparkles size={24} className="text-white" />,
        title: 'New features',
        description: 'Get notified when we ship new capabilities.',
      },
      {
        icon: <HiOutlineBell size={24} className="text-white" />,
        title: 'Release notes',
        description: 'Monthly digest of all updates and fixes.',
      },
    ],
  },
};

// All variants
export const AllVariants: Story = {
  render: () => (
    <div className="space-y-8">
      <MockNewsletter variant="simple" />
      <MockNewsletter variant="default" />
      <MockNewsletter variant="withFeatures" />
      <MockNewsletter variant="card" />
    </div>
  ),
};
