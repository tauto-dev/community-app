'use client';

/**
 * Light / Dark / System as miniature app windows, painted with each scheme's
 * real neutrals (colors.config.ts) and the live accent, so the choice is seen
 * rather than read. Radio semantics (arrow keys, one tab stop) via Radio.Group.
 */
import { Box, Group, Radio, SimpleGrid, Text, type MantineColorScheme } from '@mantine/core';
import { HiCheckCircle } from 'react-icons/hi';
import { colors } from '@tauto/ui/tokens';

type Neutrals = (typeof colors.neutral)['light' | 'dark'];

const MODES: { value: MantineColorScheme; label: string; hint: string }[] = [
  { value: 'light', label: 'Light', hint: 'Bright surfaces' },
  { value: 'dark', label: 'Dark', hint: 'Easy on the eyes' },
  { value: 'auto', label: 'System', hint: 'Follows your OS' },
];

/** A schematic app window: sidebar, header, one card with a primary action. */
function Window({ n }: { n: Neutrals }) {
  const bar = (width: string, color: string = n.border) => (
    <Box h={4} w={width} style={{ borderRadius: 2, background: color }} />
  );
  return (
    <Box style={{ position: 'absolute', inset: 0, display: 'flex', background: n.page }}>
      <Box w="26%" p={6} style={{ background: n.surface2, borderRight: `1px solid ${n.border}`, display: 'flex', flexDirection: 'column', gap: 5 }}>
        {bar('70%', 'var(--color-brand-500)')}
        {bar('85%')}
        {bar('60%')}
      </Box>
      <Box p={8} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {bar('45%', n.textSecondary)}
        <Box p={6} style={{ flex: 1, background: n.surface, border: `1px solid ${n.border}`, borderRadius: 4, display: 'flex', flexDirection: 'column', gap: 5 }}>
          {bar('80%')}
          {bar('55%')}
          <Box mt="auto" h={8} w={28} style={{ borderRadius: 3, background: 'var(--color-brand-500)' }} />
        </Box>
      </Box>
    </Box>
  );
}

function ModePreview({ mode }: { mode: MantineColorScheme }) {
  return (
    <Box aria-hidden="true" pos="relative" className="overflow-hidden rounded-md border border-line" style={{ aspectRatio: '16 / 10' }}>
      <Window n={mode === 'dark' ? colors.neutral.dark : colors.neutral.light} />
      {mode === 'auto' && (
        <Box style={{ position: 'absolute', inset: 0, clipPath: 'polygon(58% 0, 100% 0, 100% 100%, 42% 100%)' }}>
          <Window n={colors.neutral.dark} />
        </Box>
      )}
    </Box>
  );
}

export interface ModePickerProps {
  value: MantineColorScheme;
  onChange: (value: MantineColorScheme) => void;
}

export function ModePicker({ value, onChange }: ModePickerProps) {
  return (
    <Radio.Group value={value} onChange={(v) => onChange(v as MantineColorScheme)} aria-label="Colour mode">
      <SimpleGrid cols={3} spacing={{ base: 'xs', sm: 'sm' }}>
        {MODES.map((mode) => (
          <Radio.Card
            key={mode.value}
            value={mode.value}
            radius="md"
            p={{ base: 6, sm: 8 }}
            className="group transition-colors-shadow duration-150 hover:border-line-strong data-[checked]:border-brand-500 data-[checked]:shadow-[0_0_0_1px_var(--color-brand-500)]"
          >
            <ModePreview mode={mode.value} />
            <Group justify="space-between" wrap="nowrap" gap="xs" px={4} pt={8} pb={2}>
              <div>
                <Text size="sm" fw={600} lh={1.3}>{mode.label}</Text>
                <Text size="xs" c="dimmed" lh={1.3} visibleFrom="xs">{mode.hint}</Text>
              </div>
              <HiCheckCircle
                size={18}
                aria-hidden="true"
                className="shrink-0 text-content-brand opacity-0 transition-opacity duration-150 group-data-[checked]:opacity-100"
              />
            </Group>
          </Radio.Card>
        ))}
      </SimpleGrid>
    </Radio.Group>
  );
}
