import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import SetupGuideDrawer from '@/components/ui/setup-guide/SetupGuideDrawer';
import { getSetupGuide } from '@/components/ui/setup-guide/guides';
import type { SetupGuideContext } from '@/types';

const ctx: SetupGuideContext = { namespace: 'acme', canWrite: true };

const meta: Meta<typeof SetupGuideDrawer> = {
  title: 'Shared/SetupGuide',
  component: SetupGuideDrawer,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Step-by-step guide for a tenant feature that needs something obtained outside Tauto — a cluster token, an OIDC client, a VPN config. One scroll column rather than a wizard, so step 3 stays readable while you are doing step 2.',
      },
    },
  },
  args: { opened: true, onClose: () => {}, withinPortal: false },
  decorators: [
    (Story) => (
      <MantineProvider>
        <div style={{ minHeight: '100vh' }}>
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof SetupGuideDrawer>;

export const Kubernetes: Story = {
  args: { guide: getSetupGuide('kubernetes', ctx) },
};

/** The last step is a lockout warning, which gets an amber marker. */
export const SsoWithEnforceWarning: Story = {
  args: { guide: getSetupGuide('sso', ctx) },
};

/** Guides with no test endpoint show only the CTA in the footer. */
export const TwoFactor: Story = {
  args: { guide: getSetupGuide('two-factor', ctx) },
};

/** A read-only member still gets the guide; only the CTA is disabled. */
export const ReadOnly: Story = {
  args: {
    guide: getSetupGuide('kubernetes', {
      ...ctx,
      canWrite: false,
      writeDisabledReason: 'You need admin permissions to change this setting.',
    }),
  },
};

/** With a `test` prop the footer gains a second action. */
export const WithConnectionTest: Story = {
  args: {
    guide: getSetupGuide('sso', { ...ctx, values: { connectionId: 3 } }),
    test: {
      label: 'Test connection',
      run: async () => ({ success: true, message: 'Discovery document fetched successfully.' }),
    },
  },
};
