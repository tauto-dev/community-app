'use client';

/**
 * Form / Visual as miniature resource windows, so the difference is seen before
 * choosing: labelled fields on one side, a small node graph on the other.
 * Radio semantics (arrow keys, one tab stop) via Radio.Group, like ModePicker.
 */
import { Box, Group, Radio, SimpleGrid, Text, useComputedColorScheme } from '@mantine/core';
import { HiCheckCircle } from 'react-icons/hi';
import { colors } from '@tauto/ui/tokens';
import type { ResourceView } from '@/types/resource-view.types';

const VIEWS: { value: ResourceView; label: string; hint: string }[] = [
  { value: 'form', label: 'Form', hint: 'Fields and tables' },
  { value: 'visual', label: 'Visual', hint: 'A diagram of the pieces' },
];

type Neutrals = (typeof colors.neutral)['light' | 'dark'];

const BRAND = 'var(--color-brand-500)';

/** Both samples share one 320x180 canvas, scaled uniformly so shapes keep their proportions. */
function FormSample({ n }: { n: Neutrals }) {
  const label = (x: number, y: number, w: number) => (
    <rect x={x} y={y} width={w} height={5} rx={2.5} fill={n.textSecondary} opacity={0.55} />
  );
  const input = (x: number, y: number, w: number, filled = 0) => (
    <g>
      <rect x={x} y={y} width={w} height={20} rx={4} fill={n.surface} stroke={n.border} />
      {filled > 0 && <rect x={x + 8} y={y + 8} width={filled} height={4} rx={2} fill={n.textSecondary} opacity={0.35} />}
    </g>
  );
  return (
    <>
      <rect x={20} y={16} width={96} height={8} rx={4} fill={n.textSecondary} />
      {label(20, 40, 36)}{input(20, 49, 130, 60)}
      {label(170, 40, 44)}{input(170, 49, 130, 40)}
      {label(20, 82, 52)}{input(20, 91, 280, 110)}
      {label(20, 124, 40)}{input(20, 133, 130)}
      {label(170, 124, 48)}{input(170, 133, 130, 70)}
      <rect x={240} y={162} width={60} height={12} rx={4} fill={BRAND} />
    </>
  );
}

function VisualSample({ n }: { n: Neutrals }) {
  const node = (x: number, y: number, primary = false) => (
    <g>
      <rect x={x} y={y} width={72} height={34} rx={7} fill={primary ? BRAND : n.surface} stroke={primary ? BRAND : n.border} strokeWidth={1.5} />
      <rect x={x + 10} y={y + 11} width={34} height={4} rx={2} fill={primary ? colors.white : n.textSecondary} opacity={primary ? 0.9 : 0.5} />
      <rect x={x + 10} y={y + 20} width={22} height={4} rx={2} fill={primary ? colors.white : n.textSecondary} opacity={primary ? 0.55 : 0.3} />
    </g>
  );
  const edge = 'M92 90 C130 90 120 44 160 44 M92 90 C130 90 120 136 160 136 M232 44 C262 44 252 90 268 90';
  return (
    <>
      {[...Array(9)].flatMap((_, i) => [...Array(16)].map((__, j) => (
        <circle key={`${i}-${j}`} cx={10 + j * 20} cy={10 + i * 20} r={1} fill={n.border} />
      )))}
      <path d={edge} fill="none" stroke={n.textSecondary} strokeWidth={1.5} opacity={0.6} />
      {node(20, 73, true)}{node(160, 27)}{node(160, 119)}{node(248, 73)}
    </>
  );
}

function ViewPreview({ view }: { view: ResourceView }) {
  const dark = useComputedColorScheme('light') === 'dark';
  const n = dark ? colors.neutral.dark : colors.neutral.light;
  return (
    <Box aria-hidden="true" className="overflow-hidden rounded-md border border-line" style={{ background: n.page }}>
      <svg viewBox="0 0 320 180" width="100%" style={{ display: 'block' }}>
        {view === 'form' ? <FormSample n={n} /> : <VisualSample n={n} />}
      </svg>
    </Box>
  );
}

export interface ResourceViewPickerProps {
  value: ResourceView;
  onChange: (value: ResourceView) => void;
}

export function ResourceViewPicker({ value, onChange }: ResourceViewPickerProps) {
  return (
    <Radio.Group value={value} onChange={(v) => onChange(v as ResourceView)} aria-label="Default resource view">
      <SimpleGrid cols={2} spacing={{ base: 'xs', sm: 'sm' }}>
        {VIEWS.map((view) => (
          <Radio.Card
            key={view.value}
            value={view.value}
            radius="md"
            p={{ base: 6, sm: 8 }}
            className="group transition-colors-shadow duration-150 hover:border-line-strong data-[checked]:border-brand-500 data-[checked]:shadow-[0_0_0_1px_var(--color-brand-500)]"
          >
            <ViewPreview view={view.value} />
            <Group justify="space-between" wrap="nowrap" gap="xs" px={4} pt={8} pb={2}>
              <div>
                <Text size="sm" fw={600} lh={1.3}>{view.label}</Text>
                <Text size="xs" c="dimmed" lh={1.3} visibleFrom="xs">{view.hint}</Text>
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
