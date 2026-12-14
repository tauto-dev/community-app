'use client';

/**
 * Theme swatches: one radio card per triplet (colors.config.ts → triplets),
 * each showing its own base / content / signal at their 60 / 30 / 10 share,
 * whatever theme is active.
 */
import { Box, Radio, SimpleGrid, Text } from '@mantine/core';
import { HiCheck } from 'react-icons/hi';
import { ACCENT_LABELS, ACCENT_NAMES, triplets, type Accent } from '@tauto/ui/tokens';

function Swatch({ accent }: { accent: Accent }) {
  const { base, content, signal } = triplets[accent];
  return (
    <Box
      aria-hidden="true"
      w={36}
      h={36}
      className="relative grid place-items-center rounded-full ring-1 ring-inset ring-black/10 dark:ring-white/15"
      style={{ background: `conic-gradient(from 200deg, ${base} 0 216deg, ${content} 216deg 324deg, ${signal} 324deg)` }}
    >
      <span
        className="grid h-5 w-5 place-items-center rounded-full opacity-0 scale-50 transition-[opacity,transform] duration-200 ease-out group-data-[checked]:opacity-100 group-data-[checked]:scale-100 motion-reduce:transition-none"
        style={{ background: signal, color: base }}
      >
        <HiCheck size={14} />
      </span>
    </Box>
  );
}

export interface AccentPickerProps {
  value: Accent;
  onChange: (value: string) => void;
  busy?: boolean;
}

export function AccentPicker({ value, onChange, busy }: AccentPickerProps) {
  return (
    <Radio.Group value={value} onChange={onChange} aria-label="Colour theme" aria-busy={busy}>
      <SimpleGrid cols={{ base: 3, sm: 5 }} spacing="sm">
        {ACCENT_NAMES.map((name) => (
          <Radio.Card
            key={name}
            value={name}
            radius="md"
            py="sm"
            px={6}
            className="group flex flex-col items-center gap-2 transition-colors-shadow duration-150 hover:border-line-strong hover:bg-surface-hover data-[checked]:border-brand-500 data-[checked]:bg-surface-accent data-[checked]:shadow-[0_0_0_1px_var(--color-brand-500)]"
          >
            <Swatch accent={name} />
            <Text size="xs" fw={500} c="var(--text-secondary)" className="group-data-[checked]:!text-content-primary">
              {ACCENT_LABELS[name]}
            </Text>
          </Radio.Card>
        ))}
      </SimpleGrid>
    </Radio.Group>
  );
}
