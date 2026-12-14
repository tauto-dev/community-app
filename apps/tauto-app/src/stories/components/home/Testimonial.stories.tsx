/**
 * Testimonial Component Stories
 * Dynamic stories for testimonial/quote sections
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Container, Text, Paper, Avatar, Group, Stack, Title, Badge } from "@mantine/core";
import '@mantine/core/styles.css';

interface TestimonialProps {
  quote: string;
  authorName: string;
  authorRole: string;
  companyName?: string;
  avatarUrl?: string;
  variant?: 'default' | 'card' | 'minimal' | 'featured';
}

// Single Testimonial Component
const MockTestimonial = ({
  quote = 'Lorem ipsum dolor sit amet consectetur adipisicing elit. Nemo expedita voluptas culpa sapiente alias molestiae.',
  authorName = 'John Doe',
  authorRole = 'CEO',
  companyName = 'Tauto',
  avatarUrl,
  variant = 'default',
}: TestimonialProps) => {
  if (variant === 'card') {
    return (
      <div className="bg-gray-50 dark:bg-gray-900 py-16">
        <Container size="sm">
          <Paper p="xl" radius="lg" shadow="md" withBorder>
            <Stack gap="lg">
              <Text size="xl" fw={500} className="italic text-gray-700 dark:text-gray-300">
                &ldquo;{quote}&rdquo;
              </Text>
              <Group gap="md">
                <Avatar 
                  src={avatarUrl} 
                  size="lg" 
                  radius="xl"
                  color="violet"
                >
                  {authorName.split(' ').map(n => n[0]).join('')}
                </Avatar>
                <div>
                  <Text fw={600}>{authorName}</Text>
                  <Text size="sm" c="dimmed">{authorRole} at {companyName}</Text>
                </div>
              </Group>
            </Stack>
          </Paper>
        </Container>
      </div>
    );
  }

  if (variant === 'minimal') {
    return (
      <div className="bg-white dark:bg-gray-900 py-12">
        <Container size="md">
          <Stack align="center" gap="md">
            <Text 
              size="xl" 
              fw={500} 
              ta="center" 
              className="italic text-gray-700 dark:text-gray-300"
            >
              &ldquo;{quote}&rdquo;
            </Text>
            <Text size="sm" c="dimmed">
              — {authorName}, {authorRole}
            </Text>
          </Stack>
        </Container>
      </div>
    );
  }

  if (variant === 'featured') {
    return (
      <div className="bg-gradient-to-br from-violet-600 to-brand-700 py-24">
        <Container size="lg">
          <Stack align="center" gap="xl">
            <Badge size="lg" variant="white" color="violet">Featured Testimonial</Badge>
            <Text 
              size="2rem" 
              fw={500} 
              ta="center" 
              className="text-white max-w-3xl leading-relaxed"
            >
              &ldquo;{quote}&rdquo;
            </Text>
            <Group gap="md">
              <Avatar 
                src={avatarUrl} 
                size="xl" 
                radius="xl"
                className="border-4 border-white/20"
              >
                {authorName.split(' ').map(n => n[0]).join('')}
              </Avatar>
              <div>
                <Text fw={600} size="lg" className="text-white">{authorName}</Text>
                <Text className="text-violet-200">{authorRole} at {companyName}</Text>
              </div>
            </Group>
          </Stack>
        </Container>
      </div>
    );
  }

  // Default variant
  return (
    <div className="bg-white dark:bg-gray-900 py-24">
      <Container size="lg">
        <div className="mx-auto max-w-2xl lg:max-w-4xl">
          <figure className="mt-10">
            <blockquote className="text-center text-xl font-semibold leading-8 text-gray-900 dark:text-gray-100 sm:text-2xl sm:leading-9">
              <p>&ldquo;{quote}&rdquo;</p>
            </blockquote>
            <figcaption className="mt-10">
              <div className="flex items-center justify-center gap-x-4">
                <Avatar 
                  src={avatarUrl} 
                  size="md" 
                  radius="xl"
                  color="violet"
                >
                  {authorName.split(' ').map(n => n[0]).join('')}
                </Avatar>
                <div className="text-center sm:text-left">
                  <Text fw={600}>{authorName}</Text>
                  <Text size="sm" c="dimmed">{authorRole} of {companyName}</Text>
                </div>
              </div>
            </figcaption>
          </figure>
        </div>
      </Container>
    </div>
  );
};

// Multiple Testimonials Grid
const TestimonialsGrid = () => {
  const testimonials = [
    {
      quote: 'Tauto has completely transformed how we manage our infrastructure. Deployments that used to take hours now take minutes.',
      authorName: 'Sarah Chen',
      authorRole: 'VP of Engineering',
      companyName: 'TechCorp',
    },
    {
      quote: 'The best Ansible automation platform we&apos;ve used. The UI is intuitive and the team loves it.',
      authorName: 'Michael Johnson',
      authorRole: 'DevOps Lead',
      companyName: 'StartupXYZ',
    },
    {
      quote: 'We reduced our deployment errors by 90% after switching to Tauto. It&apos;s been a game-changer.',
      authorName: 'Emily Rodriguez',
      authorRole: 'SRE Manager',
      companyName: 'CloudScale',
    },
  ];

  return (
    <div className="bg-gray-50 dark:bg-gray-900 py-16">
      <Container size="xl">
        <Title order={2} ta="center" mb="xl">What our customers say</Title>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <Paper key={t.authorName} p="lg" radius="md" withBorder className="h-full">
              <Stack gap="md" className="h-full">
                <Text className="flex-1 italic text-gray-600 dark:text-gray-400">
                  &ldquo;{t.quote}&rdquo;
                </Text>
                <Group gap="sm">
                  <Avatar color="violet" radius="xl">
                    {t.authorName.split(' ').map(n => n[0]).join('')}
                  </Avatar>
                  <div>
                    <Text size="sm" fw={600}>{t.authorName}</Text>
                    <Text size="xs" c="dimmed">{t.authorRole}, {t.companyName}</Text>
                  </div>
                </Group>
              </Stack>
            </Paper>
          ))}
        </div>
      </Container>
    </div>
  );
};

const meta: Meta<typeof MockTestimonial> = {
  title: 'Home/Testimonial',
  component: MockTestimonial,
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
        component: 'Testimonial and quote components for displaying customer feedback.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    quote: {
      control: 'text',
      description: 'Testimonial quote text',
    },
    authorName: {
      control: 'text',
      description: 'Author name',
    },
    authorRole: {
      control: 'text',
      description: 'Author role/title',
    },
    companyName: {
      control: 'text',
      description: 'Company name',
    },
    variant: {
      control: 'select',
      options: ['default', 'card', 'minimal', 'featured'],
      description: 'Visual variant',
    },
  },
};

export default meta;
type Story = StoryObj<typeof MockTestimonial>;

// Default
export const Default: Story = {
  args: {
    quote: 'Tauto has transformed our deployment workflow. What used to take hours now takes minutes.',
    authorName: 'Camille Laurent',
    authorRole: 'CEO',
    companyName: 'Tauto',
    variant: 'default',
  },
};

// Card variant
export const Card: Story = {
  args: {
    ...Default.args,
    variant: 'card',
  },
};

// Minimal variant
export const Minimal: Story = {
  args: {
    ...Default.args,
    variant: 'minimal',
  },
};

// Featured variant
export const Featured: Story = {
  args: {
    quote: 'This platform has revolutionized how our team approaches infrastructure automation. The intuitive interface and powerful features have made us 10x more productive.',
    authorName: 'Sarah Chen',
    authorRole: 'VP of Engineering',
    companyName: 'TechCorp',
    variant: 'featured',
  },
};

// DevOps testimonial
export const DevOpsTestimonial: Story = {
  args: {
    quote: 'Finally, an Ansible GUI that doesn&apos;t feel like an afterthought. The team adopted it instantly.',
    authorName: 'Alex Kumar',
    authorRole: 'DevOps Engineer',
    companyName: 'CloudNative Inc',
    variant: 'card',
  },
};

// Enterprise testimonial
export const EnterpriseTestimonial: Story = {
  args: {
    quote: 'We evaluated several solutions, but Tauto was the only one that met our security and compliance requirements while being easy to use.',
    authorName: 'Jennifer Smith',
    authorRole: 'CISO',
    companyName: 'Enterprise Solutions',
    variant: 'featured',
  },
};

// Testimonials grid
export const TestimonialsGridView: Story = {
  render: () => <TestimonialsGrid />,
};

// All variants
export const AllVariants: Story = {
  render: () => (
    <div className="space-y-8">
      <MockTestimonial variant="default" quote="Great platform!" authorName="John Doe" authorRole="Engineer" companyName="Tech Co" />
      <MockTestimonial variant="card" quote="Highly recommended!" authorName="Jane Smith" authorRole="CTO" companyName="Startup Inc" />
      <MockTestimonial variant="minimal" quote="Simple and effective." authorName="Bob Wilson" authorRole="Developer" companyName="Dev Co" />
      <MockTestimonial variant="featured" quote="A game-changer for our team!" authorName="Alice Brown" authorRole="VP Engineering" companyName="Enterprise Corp" />
    </div>
  ),
};
