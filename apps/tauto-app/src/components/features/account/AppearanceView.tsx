'use client';

/**
 * Presentational Appearance card body (account page): colour mode and accent
 * pickers in the account page's row layout, plus the save status. State and
 * persistence live in AppearanceSection.
 */
import { type ReactNode } from 'react';
import { Box, Divider, Group, Loader, Stack, Text, type MantineColorScheme } from '@mantine/core';
import { HiCheck } from 'react-icons/hi';
import type { Accent } from '@tauto/ui/tokens';
import { AccentPicker } from './AccentPicker';
import { ModePicker } from './ModePicker';
import { ResourceViewPicker } from './ResourceViewPicker';
import type { ResourceView } from '@/types/resource-view.types';

export type SaveState = 'idle' | 'saving' | 'saved';

function Row({ title, hint, aside, children }: { title: string; hint: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <Box py="md">
      <Stack gap="md">
        <Group justify="space-between" align="flex-start" wrap="nowrap" gap="md">
          <Box>
            <Text fw={600} size="sm">{title}</Text>
            <Text size="xs" c="dimmed" mt={2}>{hint}</Text>
          </Box>
          {aside}
        </Group>
        {children}
      </Stack>
    </Box>
  );
}

function SaveStatus({ state }: { state: SaveState }) {
  return (
    <Text size="xs" c="dimmed" aria-live="polite" className="flex h-5 shrink-0 items-center gap-1.5">
      {state === 'saving' && <><Loader size={12} aria-hidden="true" /> Saving…</>}
      {state === 'saved' && <><HiCheck size={14} aria-hidden="true" className="text-status-success" /> Saved to your account</>}
    </Text>
  );
}

export interface AppearanceViewProps {
  mode: MantineColorScheme;
  onModeChange: (mode: MantineColorScheme) => void;
  accent: Accent;
  onAccentChange: (accent: string) => void;
  saveState: SaveState;
  resourceView: ResourceView;
  onResourceViewChange: (view: ResourceView) => void;
}

export function AppearanceView({ mode, onModeChange, accent, onAccentChange, saveState, resourceView, onResourceViewChange }: AppearanceViewProps) {
  return (
    <Stack gap={0}>
      <Row title="Colour mode" hint="Applies to this device. System follows your operating system setting.">
        <ModePicker value={mode} onChange={onModeChange} />
      </Row>

      <Divider />

      <Row
        title="Accent colour"
        hint="Used for buttons, links and highlights across Tauto."
        aside={<SaveStatus state={saveState} />}
      >
        <AccentPicker value={accent} onChange={onAccentChange} busy={saveState === 'saving'} />
      </Row>

      <Divider />

      <Row title="Default view" hint="How resources such as plays and inventories open. You can still switch inside each one.">
        <ResourceViewPicker value={resourceView} onChange={onResourceViewChange} />
      </Row>
    </Stack>
  );
}
