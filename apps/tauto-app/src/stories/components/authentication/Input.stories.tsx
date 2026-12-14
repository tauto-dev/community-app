/**
 * Authentication Input Component Stories
 * Dynamic stories for form inputs used in authentication flows
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, TextInput, PasswordInput, Paper, Stack, Text, Group, Button, Checkbox } from "@mantine/core";
import '@mantine/core/styles.css';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser } from 'react-icons/hi';
import { useState } from 'react';

interface InputProps {
  label: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'password';
  required?: boolean;
  error?: string;
  disabled?: boolean;
  withIcon?: boolean;
}

// Mock Input Component
const MockInput = ({
  label = 'Email',
  placeholder = 'Enter your email',
  type = 'text',
  required = false,
  error,
  disabled = false,
  withIcon = true,
}: InputProps) => {
  const getIcon = () => {
    switch (type) {
      case 'email':
        return <HiOutlineMail size={16} />;
      case 'password':
        return <HiOutlineLockClosed size={16} />;
      default:
        return <HiOutlineUser size={16} />;
    }
  };

  if (type === 'password') {
    return (
      <PasswordInput
        label={label}
        placeholder={placeholder}
        required={required}
        error={error}
        disabled={disabled}
        leftSection={withIcon ? getIcon() : undefined}
      />
    );
  }

  return (
    <TextInput
      label={label}
      placeholder={placeholder}
      type={type}
      required={required}
      error={error}
      disabled={disabled}
      leftSection={withIcon ? getIcon() : undefined}
    />
  );
};

// Login Form Demo
const LoginFormDemo = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!email) newErrors.email = 'Email is required';
    if (!password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      alert('Login submitted!');
    }
  };

  return (
    <Paper p="xl" radius="md" withBorder className="max-w-sm mx-auto">
      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          <Text size="xl" fw={700} ta="center">Welcome back</Text>
          <Text size="sm" c="dimmed" ta="center">Sign in to your account</Text>
          
          <TextInput
            label="Email"
            placeholder="name@company.com"
            type="email"
            leftSection={<HiOutlineMail size={16} />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            required
          />
          
          <PasswordInput
            label="Password"
            placeholder="••••••••"
            leftSection={<HiOutlineLockClosed size={16} />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            required
          />
          
          <Group justify="space-between">
            <Checkbox
              label="Remember me"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.currentTarget.checked)}
            />
            <Text size="sm" c="violet" className="cursor-pointer hover:underline">
              Forgot password?
            </Text>
          </Group>
          
          <Button 
            type="submit" 
            fullWidth 
            variant="gradient" 
            gradient={{ from: 'violet', to: 'purple' }}
          >
            Sign in
          </Button>
          
          <Text size="sm" ta="center" c="dimmed">
            Don&apos;t have an account?{' '}
            <Text component="span" c="violet" className="cursor-pointer hover:underline">
              Sign up
            </Text>
          </Text>
        </Stack>
      </form>
    </Paper>
  );
};

// Registration Form Demo
const RegisterFormDemo = () => (
  <Paper p="xl" radius="md" withBorder className="max-w-sm mx-auto">
    <form onSubmit={(e) => { e.preventDefault(); alert('Registration submitted!'); }}>
      <Stack gap="md">
        <Text size="xl" fw={700} ta="center">Create account</Text>
        <Text size="sm" c="dimmed" ta="center">Join Tauto today</Text>
        
        <Group grow>
          <TextInput
            label="First name"
            placeholder="John"
            leftSection={<HiOutlineUser size={16} />}
          />
          <TextInput
            label="Last name"
            placeholder="Doe"
          />
        </Group>
        
        <TextInput
          label="Email"
          placeholder="name@company.com"
          type="email"
          leftSection={<HiOutlineMail size={16} />}
          required
        />
        
        <PasswordInput
          label="Password"
          placeholder="Create a strong password"
          leftSection={<HiOutlineLockClosed size={16} />}
          required
        />
        
        <PasswordInput
          label="Confirm password"
          placeholder="Repeat your password"
          leftSection={<HiOutlineLockClosed size={16} />}
          required
        />
        
        <Checkbox
          label="I agree to the Terms of Service and Privacy Policy"
          required
        />
        
        <Button 
          type="submit" 
          fullWidth 
          variant="gradient" 
          gradient={{ from: 'violet', to: 'purple' }}
        >
          Create account
        </Button>
      </Stack>
    </form>
  </Paper>
);

const meta: Meta<typeof MockInput> = {
  title: 'Authentication/Inputs',
  component: MockInput,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Paper p="xl" withBorder className="max-w-md">
          <Story />
        </Paper>
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Form input components for authentication flows (login, registration, password reset).',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    label: {
      control: 'text',
      description: 'Input label',
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text',
    },
    type: {
      control: 'select',
      options: ['text', 'email', 'password'],
      description: 'Input type',
    },
    required: {
      control: 'boolean',
      description: 'Whether the field is required',
    },
    error: {
      control: 'text',
      description: 'Error message',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the input is disabled',
    },
    withIcon: {
      control: 'boolean',
      description: 'Show left icon',
    },
  },
};

export default meta;
type Story = StoryObj<typeof MockInput>;

// Default text input
export const Default: Story = {
  args: {
    label: 'Username',
    placeholder: 'Enter your username',
    type: 'text',
    required: false,
    withIcon: true,
  },
};

// Email input
export const EmailInput: Story = {
  args: {
    label: 'Email',
    placeholder: 'name@company.com',
    type: 'email',
    required: true,
    withIcon: true,
  },
};

// Password input
export const PasswordInputStory: Story = {
  args: {
    label: 'Password',
    placeholder: '••••••••',
    type: 'password',
    required: true,
    withIcon: true,
  },
};

// With error
export const WithError: Story = {
  args: {
    label: 'Email',
    placeholder: 'name@company.com',
    type: 'email',
    error: 'Please enter a valid email address',
    withIcon: true,
  },
};

// Disabled
export const Disabled: Story = {
  args: {
    label: 'Email',
    placeholder: 'name@company.com',
    type: 'email',
    disabled: true,
    withIcon: true,
  },
};

// Without icon
export const WithoutIcon: Story = {
  args: {
    label: 'Username',
    placeholder: 'Enter your username',
    type: 'text',
    withIcon: false,
  },
};

// Login form
export const LoginForm: Story = {
  render: () => (
    <MantineProvider>
      <LoginFormDemo />
    </MantineProvider>
  ),
  decorators: [],
  parameters: {
    layout: 'centered',
  },
};

// Registration form
export const RegistrationForm: Story = {
  render: () => (
    <MantineProvider>
      <RegisterFormDemo />
    </MantineProvider>
  ),
  decorators: [],
  parameters: {
    layout: 'centered',
  },
};

// All input types
export const AllInputTypes: Story = {
  render: () => (
    <Stack gap="md">
      <MockInput label="Username" placeholder="Enter username" type="text" withIcon />
      <MockInput label="Email" placeholder="name@company.com" type="email" withIcon />
      <MockInput label="Password" placeholder="••••••••" type="password" withIcon />
      <MockInput label="With Error" placeholder="Invalid input" type="text" error="This field has an error" withIcon />
      <MockInput label="Disabled" placeholder="Cannot edit" type="text" disabled withIcon />
    </Stack>
  ),
  decorators: [
    (Story) => (
      <MantineProvider>
        <Paper p="xl" withBorder className="max-w-md">
          <Story />
        </Paper>
      </MantineProvider>
    ),
  ],
};
