/**
 * Login Form Stories
 * Dynamic stories for the authentication login form component
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Paper, TextInput, PasswordInput, Button, Text, Stack, Container, Group, Checkbox, Anchor } from "@mantine/core";
import '@mantine/core/styles.css';
import { useState } from 'react';
import { 
  HiOutlineMail, 
  HiOutlineLockClosed, 
  HiOutlineLogin,
  HiOutlineUserCircle
} from 'react-icons/hi';
import { FaGithub } from 'react-icons/fa';
import { FcGoogle } from 'react-icons/fc';

interface MockLoginFormProps {
  title?: string;
  showOAuth?: boolean;
  showRegisterLink?: boolean;
  showRememberMe?: boolean;
  showForgotPassword?: boolean;
  error?: string;
  isLoading?: boolean;
  enableWrapper?: boolean;
}

// Mock Login Form
const MockLoginForm = ({
  title = 'Sign in to your account',
  showOAuth = true,
  showRegisterLink = true,
  showRememberMe = false,
  showForgotPassword = false,
  error = '',
  isLoading = false,
  enableWrapper = false,
}: MockLoginFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localLoading, setLocalLoading] = useState(isLoading);
  const [localError, setLocalError] = useState(error);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    
    if (!email) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Invalid email format';
    if (!password) errors.password = 'Password is required';
    else if (password.length < 6) errors.password = 'Password must be at least 6 characters';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLocalLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setLocalLoading(false);
      if (email === 'error@test.com') {
        setLocalError('Invalid credentials. Please try again.');
      } else {
        alert(`Login successful! Email: ${email}`);
      }
    }, 1500);
  };

  const formContent = (
    <>
      <form onSubmit={handleSubmit} className="w-full">
        <Stack gap="sm">
          <Paper
            p="sm"
            radius="md"
            withBorder
            className="bg-gradient-to-br from-violet-50 to-blue-50"
          >
            <div className="flex items-center gap-3 mb-2">
              <HiOutlineMail className="text-violet-600" size={18} />
              <h2 className="text-sm font-semibold text-gray-700 m-0">
                Login
              </h2>
            </div>

            <TextInput
              label="Email"
              type="email"
              placeholder="name@company.com"
              leftSection={<HiOutlineMail size={16} />}
              required
              size="sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              classNames={{ input: 'py-2' }}
            />

            <PasswordInput
              label="Password"
              placeholder="••••••••"
              leftSection={<HiOutlineLockClosed size={16} />}
              required
              size="sm"
              className="mt-2"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              classNames={{ input: 'py-2' }}
            />

            {(showRememberMe || showForgotPassword) && (
              <Group justify="space-between" mt="sm">
                {showRememberMe && (
                  <Checkbox size="xs" label="Remember me" />
                )}
                {showForgotPassword && (
                  <Anchor size="xs" c="violet">Forgot password?</Anchor>
                )}
              </Group>
            )}
          </Paper>

          {localError && (
            <Paper
              p="sm"
              radius="md"
              className="bg-red-50 border border-red-200"
            >
              <Text c="red" size="sm">
                {localError}
              </Text>
            </Paper>
          )}

          <div className="pt-1">
            <Button
              type="submit"
              color="violet"
              size="md"
              loading={localLoading}
              disabled={localLoading}
              className="w-full bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-700 hover:to-blue-700"
              leftSection={<HiOutlineLogin size={18} />}
            >
              Sign in
            </Button>
          </div>
        </Stack>
      </form>

      {showOAuth && (
        <div className="relative mt-3">
          <div className="flex items-center justify-center">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 bg-white/90 backdrop-blur-sm p-2 rounded-xl shadow-md border border-gray-100 max-w-[360px] w-full">
              <Button
                leftSection={<FcGoogle size={18} />}
                variant="default"
                size="sm"
                className="w-full sm:flex-1 sm:max-w-[170px] hover:shadow-xl hover:-translate-y-0.5 transition-transform"
                onClick={() => alert('Google OAuth clicked')}
              >
                <span className="text-sm font-medium truncate">
                  Sign in with Google
                </span>
              </Button>

              <div className="hidden sm:block h-6 w-px bg-gray-200" />

              <Button
                leftSection={<FaGithub size={16} />}
                size="sm"
                color="dark"
                className="w-full sm:flex-1 sm:max-w-[160px] hover:shadow-xl hover:-translate-y-0.5 transition-transform"
                onClick={() => alert('GitHub OAuth clicked')}
              >
                <span className="text-sm font-medium truncate">
                  Sign in with GitHub
                </span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {showRegisterLink && (
        <p className="mt-3 text-center text-sm text-gray-500">
          Not a member?{' '}
          <Anchor
            component="span"
            className="font-semibold text-violet-600 hover:text-violet-700 transition-colors cursor-pointer"
          >
            Register
          </Anchor>
        </p>
      )}
    </>
  );

  if (enableWrapper) {
    return (
      <Container size="xs" className="py-8">
        <Paper p="xl" radius="lg" shadow="md" withBorder>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-violet-100 rounded-lg">
              <HiOutlineUserCircle className="text-violet-600" size={24} />
            </div>
            <h1 className="text-xl font-bold text-gray-900 m-0">{title}</h1>
          </div>
          {formContent}
        </Paper>
      </Container>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 mb-5">
        {title}
      </h1>
      {formContent}
    </div>
  );
};

// Registration Form
const MockRegistrationForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value });
    setErrors({ ...errors, [field]: '' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      alert('Registration successful!');
    }, 1500);
  };

  return (
    <Container size="xs" className="py-8">
      <Paper p="xl" radius="lg" shadow="md" withBorder>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-violet-100 rounded-lg">
            <HiOutlineUserCircle className="text-violet-600" size={24} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 m-0">Create an account</h1>
        </div>

        <form onSubmit={handleSubmit}>
          <Stack gap="sm">
            <TextInput
              label="Full Name"
              placeholder="John Doe"
              required
              value={formData.name}
              onChange={handleChange('name')}
              error={errors.name}
            />
            <TextInput
              label="Email"
              type="email"
              placeholder="name@company.com"
              leftSection={<HiOutlineMail size={16} />}
              required
              value={formData.email}
              onChange={handleChange('email')}
              error={errors.email}
            />
            <PasswordInput
              label="Password"
              placeholder="••••••••"
              leftSection={<HiOutlineLockClosed size={16} />}
              required
              value={formData.password}
              onChange={handleChange('password')}
              error={errors.password}
            />
            <PasswordInput
              label="Confirm Password"
              placeholder="••••••••"
              leftSection={<HiOutlineLockClosed size={16} />}
              required
              value={formData.confirmPassword}
              onChange={handleChange('confirmPassword')}
              error={errors.confirmPassword}
            />
            <Button
              type="submit"
              color="violet"
              size="md"
              loading={isLoading}
              className="w-full mt-2"
              leftSection={<HiOutlineLogin size={18} />}
            >
              Create Account
            </Button>
          </Stack>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Anchor component="span" className="font-semibold text-violet-600 cursor-pointer">
            Sign in
          </Anchor>
        </p>
      </Paper>
    </Container>
  );
};

const meta: Meta<typeof MockLoginForm> = {
  title: 'Features/Authentication/LoginForm',
  component: MockLoginForm,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Story />
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Authentication form with email/password login, OAuth providers, and registration link.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    title: {
      control: 'text',
      description: 'Form title',
    },
    showOAuth: {
      control: 'boolean',
      description: 'Show OAuth provider buttons',
    },
    showRegisterLink: {
      control: 'boolean',
      description: 'Show registration link',
    },
    showRememberMe: {
      control: 'boolean',
      description: 'Show remember me checkbox',
    },
    showForgotPassword: {
      control: 'boolean',
      description: 'Show forgot password link',
    },
    error: {
      control: 'text',
      description: 'Error message to display',
    },
    isLoading: {
      control: 'boolean',
      description: 'Loading state',
    },
    enableWrapper: {
      control: 'boolean',
      description: 'Wrap form in centered container',
    },
  },
};

export default meta;
type Story = StoryObj<typeof MockLoginForm>;

// Default
export const Default: Story = {
  args: {
    title: 'Sign in to your account',
    showOAuth: true,
    showRegisterLink: true,
    showRememberMe: false,
    showForgotPassword: false,
    error: '',
    isLoading: false,
    enableWrapper: false,
  },
};

// With wrapper
export const WithWrapper: Story = {
  args: {
    ...Default.args,
    enableWrapper: true,
  },
};

// With error
export const WithError: Story = {
  args: {
    ...Default.args,
    error: 'Invalid email or password. Please try again.',
    enableWrapper: true,
  },
};

// Loading state
export const Loading: Story = {
  args: {
    ...Default.args,
    isLoading: true,
    enableWrapper: true,
  },
};

// Without OAuth
export const WithoutOAuth: Story = {
  args: {
    ...Default.args,
    showOAuth: false,
    enableWrapper: true,
  },
};

// Full featured
export const FullFeatured: Story = {
  args: {
    title: 'Welcome back!',
    showOAuth: true,
    showRegisterLink: true,
    showRememberMe: true,
    showForgotPassword: true,
    enableWrapper: true,
  },
};

// Minimal
export const Minimal: Story = {
  args: {
    title: 'Login',
    showOAuth: false,
    showRegisterLink: false,
    showRememberMe: false,
    showForgotPassword: false,
    enableWrapper: true,
  },
};

// Registration form
export const RegistrationForm: Story = {
  render: () => (
    <MantineProvider>
      <MockRegistrationForm />
    </MantineProvider>
  ),
};

// All form states
export const FormStates: Story = {
  render: () => (
    <MantineProvider>
      <Container size="lg" className="py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <Text fw={600} mb="sm">Default State</Text>
            <Paper p="md" withBorder>
              <MockLoginForm showOAuth={false} />
            </Paper>
          </div>
          <div>
            <Text fw={600} mb="sm">With Error</Text>
            <Paper p="md" withBorder>
              <MockLoginForm showOAuth={false} error="Invalid credentials" />
            </Paper>
          </div>
          <div>
            <Text fw={600} mb="sm">Loading</Text>
            <Paper p="md" withBorder>
              <MockLoginForm showOAuth={false} isLoading />
            </Paper>
          </div>
          <div>
            <Text fw={600} mb="sm">Full Featured</Text>
            <Paper p="md" withBorder>
              <MockLoginForm 
                showOAuth 
                showRememberMe 
                showForgotPassword 
              />
            </Paper>
          </div>
        </div>
      </Container>
    </MantineProvider>
  ),
};
