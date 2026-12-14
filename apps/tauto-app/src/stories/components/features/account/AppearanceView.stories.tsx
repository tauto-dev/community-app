import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { MantineProvider, Paper, useMantineColorScheme, type MantineColorScheme } from '@mantine/core';
import '@mantine/core/styles.css';
import { applyAccent, isAccent } from '@tauto/ui/theme';
import type { Accent } from '@tauto/ui/tokens';
import type { ResourceView } from '@/types/resource-view.types';
import { AppearanceView, type SaveState } from '@/components/features/account/AppearanceView';
import { cssVariablesResolver, theme } from '@/theme';

/** Interactive harness: real colour-mode switching and accent swap, fake save. */
function Harness({ initialAccent }: { initialAccent: Accent }) {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const [accent, setAccent] = useState<Accent>(() => {
    applyAccent(initialAccent);
    return initialAccent;
  });
  const [resourceView, setResourceView] = useState<ResourceView>('form');
  const [saveState, setSaveState] = useState<SaveState>('idle');

  const chooseAccent = (value: string) => {
    if (!isAccent(value)) return;
    setAccent(value);
    applyAccent(value);
    setSaveState('saving');
    setTimeout(() => setSaveState('saved'), 600);
  };

  return (
    <Paper withBorder radius="lg" p="xl" maw={760}>
      <AppearanceView
        mode={colorScheme as MantineColorScheme}
        onModeChange={setColorScheme}
        accent={accent}
        onAccentChange={chooseAccent}
        saveState={saveState}
        resourceView={resourceView}
        onResourceViewChange={setResourceView}
      />
    </Paper>
  );
}

const meta: Meta<typeof Harness> = {
  title: 'Features/Account/Appearance',
  component: Harness,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Account page → Appearance. Colour mode (this device) as live previews and the accent colour ' +
          '(saved to the account). Picking an accent re-themes the whole page via `data-accent`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Harness>;

export const Light: Story = {
  args: { initialAccent: 'lime' },
  decorators: [(Story) => (
    <MantineProvider theme={theme} cssVariablesResolver={cssVariablesResolver} forceColorScheme="light">
      <Story />
    </MantineProvider>
  )],
};

export const DarkOcean: Story = {
  args: { initialAccent: 'ocean' },
  decorators: [(Story) => (
    <MantineProvider theme={theme} cssVariablesResolver={cssVariablesResolver} forceColorScheme="dark">
      <Story />
    </MantineProvider>
  )],
};
