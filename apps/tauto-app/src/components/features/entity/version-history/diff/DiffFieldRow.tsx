import { Badge, Group, Paper, Stack, Text } from '@mantine/core';
import { DIFF_FIELD_CARD_CLASS, DIFF_INLINE_PANEL_CLASS, DIFF_STATUS_BADGE_META } from './constants';
import DiffPane from './DiffPane';
import type { DiffViewMode, FieldDiff } from './useDiffEngine';

interface Props {
  field: FieldDiff;
  viewMode: DiffViewMode;
  targetRevision: number | null;
  currentRevision: number | null;
  hoveredChangeId: string | null;
  focusedChangeId: string | null;
  onHoverChange: (id: string | null) => void;
  onFocusChange: (id: string) => void;
  registerChangeRef: (id: string, element: HTMLElement | null) => void;
}

function statusBadge(field: FieldDiff) {
  const meta = DIFF_STATUS_BADGE_META[field.status];
  return <Badge size="xs" color={meta.color} variant="light">{meta.label}</Badge>;
}

export default function DiffFieldRow({
  field,
  viewMode,
  targetRevision,
  currentRevision,
  hoveredChangeId,
  focusedChangeId,
  onHoverChange,
  onFocusChange,
  registerChangeRef,
}: Props) {
  return (
    <Paper withBorder radius="md" p="sm" className={DIFF_FIELD_CARD_CLASS}>
      <Stack gap="xs">
        <Group justify="space-between" align="center">
          <Group gap="xs" align="center">
            <Text fw={600} size="sm">{field.key}</Text>
            <Text size="xs" c="dimmed">
              Rev {targetRevision ?? '—'} to Current {currentRevision ?? '—'}
            </Text>
          </Group>
          <Group gap="xs">{statusBadge(field)}</Group>
        </Group>

        {viewMode === 'side-by-side' ? (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <DiffPane
              side="previous"
              revision={targetRevision}
              tokens={field.previousTokens}
              hoveredChangeId={hoveredChangeId}
              focusedChangeId={focusedChangeId}
              onHoverChange={onHoverChange}
              onFocusChange={onFocusChange}
              registerChangeRef={registerChangeRef}
            />

            <DiffPane
              side="current"
              revision={currentRevision}
              tokens={field.currentTokens}
              hoveredChangeId={hoveredChangeId}
              focusedChangeId={focusedChangeId}
              onHoverChange={onHoverChange}
              onFocusChange={onFocusChange}
              registerChangeRef={registerChangeRef}
            />
          </div>
        ) : (
          <Paper withBorder radius="md" p="xs" className={DIFF_INLINE_PANEL_CLASS}>
            <Stack gap={8}>
              <DiffPane
                side="previous"
                revision={targetRevision}
                tokens={field.previousTokens}
                hoveredChangeId={hoveredChangeId}
                focusedChangeId={focusedChangeId}
                onHoverChange={onHoverChange}
                onFocusChange={onFocusChange}
                registerChangeRef={registerChangeRef}
              />

              <DiffPane
                side="current"
                revision={currentRevision}
                tokens={field.currentTokens}
                hoveredChangeId={hoveredChangeId}
                focusedChangeId={focusedChangeId}
                onHoverChange={onHoverChange}
                onFocusChange={onFocusChange}
                registerChangeRef={registerChangeRef}
              />
            </Stack>
          </Paper>
        )}
      </Stack>
    </Paper>
  );
}
