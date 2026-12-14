import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollArea, Stack, Text } from '@mantine/core';
import DiffFieldRow from './DiffFieldRow';
import DiffHeader from './DiffHeader';
import { DIFF_DEFAULT_SKIP_KEYS, DIFF_MOBILE_MEDIA_QUERY } from './constants';
import { useDiffEngine, type DiffViewMode } from './useDiffEngine';

interface Props {
  previousResource: Record<string, unknown>;
  currentResource: Record<string, unknown>;
  targetRevision: number | null;
  currentRevision: number | null;
}

export default function DiffViewer({ previousResource, currentResource, targetRevision, currentRevision }: Props) {
  const { fields } = useDiffEngine({
    previous: previousResource,
    current: currentResource,
    skipKeys: [...DIFF_DEFAULT_SKIP_KEYS],
  });

  const [viewMode, setViewMode] = useState<DiffViewMode>('side-by-side');
  const [showUnchanged, setShowUnchanged] = useState(false);
  const [hoveredChangeId, setHoveredChangeId] = useState<string | null>(null);
  const [focusedChangeId, setFocusedChangeId] = useState<string | null>(null);

  const changeRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const query = window.matchMedia(DIFF_MOBILE_MEDIA_QUERY);

    const syncViewMode = () => {
      setViewMode(query.matches ? 'inline' : 'side-by-side');
    };

    syncViewMode();
    query.addEventListener('change', syncViewMode);

    return () => {
      query.removeEventListener('change', syncViewMode);
    };
  }, []);

  const filteredFields = useMemo(() => {
    return fields.filter((field) => showUnchanged || field.status !== 'unchanged');
  }, [fields, showUnchanged]);

  const orderedChangeIds = useMemo(() => {
    const ids = filteredFields.flatMap((field) => field.changes.map((change) => change.id));
    return Array.from(new Set(ids));
  }, [filteredFields]);

  // Fall back to the first available change if the focused one is no longer
  // in the (possibly filtered) list, instead of syncing via an effect.
  const effectiveFocusedChangeId = focusedChangeId && orderedChangeIds.includes(focusedChangeId)
    ? focusedChangeId
    : orderedChangeIds[0] ?? null;


  const focusChange = (changeId: string) => {
    setFocusedChangeId(changeId);
    const target = changeRefs.current[changeId];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      target.focus({ preventScroll: true });
    }
  };

  const navigateChanges = (direction: 1 | -1) => {
    if (orderedChangeIds.length === 0) return;

    if (!effectiveFocusedChangeId) {
      const first = orderedChangeIds[0];
      if (first) focusChange(first);
      return;
    }

    const currentIndex = orderedChangeIds.indexOf(effectiveFocusedChangeId);
    const nextIndex = currentIndex < 0
      ? 0
      : (currentIndex + direction + orderedChangeIds.length) % orderedChangeIds.length;

    const next = orderedChangeIds[nextIndex];
    if (next) focusChange(next);
  };

  return (
    <Stack gap="sm" role="region" aria-label="Revision diff viewer" style={{ flex: 1, minHeight: 0 }}>
      <DiffHeader
        viewMode={viewMode}
        showUnchanged={showUnchanged}
        onViewModeChange={setViewMode}
        onToggleUnchanged={setShowUnchanged}
        onPreviousChange={() => navigateChanges(-1)}
        onNextChange={() => navigateChanges(1)}
        hasChanges={orderedChangeIds.length > 0}
      />

      <ScrollArea style={{ flex: 1, minHeight: 0 }} type="always" offsetScrollbars>
        <Stack gap="sm" pr="xs">
          {filteredFields.length === 0 ? (
            <Text size="sm" c="dimmed" ta="center" py="md">
              No differences to display.
            </Text>
          ) : (
            filteredFields.map((field) => (
              <DiffFieldRow
                key={field.key}
                field={field}
                viewMode={viewMode}
                targetRevision={targetRevision}
                currentRevision={currentRevision}
                hoveredChangeId={hoveredChangeId}
                focusedChangeId={effectiveFocusedChangeId}
                onHoverChange={setHoveredChangeId}
                onFocusChange={focusChange}
                registerChangeRef={(id, element) => {
                  changeRefs.current[id] = element;
                }}
              />
            ))
          )}
        </Stack>
      </ScrollArea>
    </Stack>
  );
}
