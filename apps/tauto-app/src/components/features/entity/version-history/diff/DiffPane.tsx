import { Group, Paper, Stack, Text } from '@mantine/core';
import { DIFF_EMPTY_FALLBACK, DIFF_PANE_CLASS, DIFF_SIDE_META, type DiffSide } from './constants';
import DiffValueRenderer from './DiffValueRenderer';
import type { DiffToken } from './useDiffEngine';

interface Props {
  side: DiffSide;
  revision: number | null;
  tokens: DiffToken[];
  hoveredChangeId: string | null;
  focusedChangeId: string | null;
  onHoverChange: (id: string | null) => void;
  onFocusChange: (id: string) => void;
  registerChangeRef: (id: string, element: HTMLElement | null) => void;
}

export default function DiffPane({
  side,
  revision,
  tokens,
  hoveredChangeId,
  focusedChangeId,
  onHoverChange,
  onFocusChange,
  registerChangeRef,
}: Props) {
  return (
    <Paper withBorder radius="md" p="xs" className={DIFF_PANE_CLASS}>
      <Stack gap={6}>
        <Group justify="space-between" align="center">
          <Text size="xs" fw={600}>{DIFF_SIDE_META[side].label}</Text>
          <Text size="xs" c="dimmed">Rev {revision ?? '—'}</Text>
        </Group>
        <DiffValueRenderer
          tokens={tokens}
          side={side}
          emptyFallback={DIFF_EMPTY_FALLBACK}
          hoveredChangeId={hoveredChangeId}
          focusedChangeId={focusedChangeId}
          onHoverChange={onHoverChange}
          onFocusChange={onFocusChange}
          registerChangeRef={registerChangeRef}
        />
      </Stack>
    </Paper>
  );
}