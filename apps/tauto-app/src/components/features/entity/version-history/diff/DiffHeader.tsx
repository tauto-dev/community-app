import { ActionIcon, Group, SegmentedControl, Switch, Tooltip } from '@mantine/core';
import { HiOutlineChevronDown, HiOutlineChevronUp, HiOutlineChevronLeft, HiOutlineChevronRight } from 'react-icons/hi';
import { DIFF_HEADER_CLASS, DIFF_VIEW_MODE_OPTIONS } from './constants';
import type { DiffViewMode } from './useDiffEngine';

interface Props {
  viewMode: DiffViewMode;
  showUnchanged: boolean;
  onViewModeChange: (mode: DiffViewMode) => void;
  onToggleUnchanged: (value: boolean) => void;
  onPreviousChange: () => void;
  onNextChange: () => void;
  hasChanges: boolean;
}

export default function DiffHeader({
  viewMode,
  showUnchanged,
  onViewModeChange,
  onToggleUnchanged,
  onPreviousChange,
  onNextChange,
  hasChanges,
}: Props) {
  return (
    <div className={DIFF_HEADER_CLASS}>
      <Group justify="space-between" align="center" wrap="wrap" gap="sm">
        <Group gap="xs" align="center" wrap="wrap">
          <SegmentedControl
            size="xs"
            value={viewMode}
            onChange={(value) => onViewModeChange(value as DiffViewMode)}
            data={[...DIFF_VIEW_MODE_OPTIONS]}
            aria-label="Diff view mode"
          />

          <Switch
            size="xs"
            checked={showUnchanged}
            onChange={(event) => onToggleUnchanged(event.currentTarget.checked)}
            label="Show unchanged"
          />
        </Group>

        <Group gap={6}>
          <Tooltip label="Collapse unchanged">
            <ActionIcon size="sm" variant="light" disabled={!showUnchanged} onClick={() => onToggleUnchanged(false)} aria-label="Collapse unchanged fields">
              <HiOutlineChevronUp size={14} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Expand unchanged">
            <ActionIcon size="sm" variant="light" disabled={showUnchanged} onClick={() => onToggleUnchanged(true)} aria-label="Expand unchanged fields">
              <HiOutlineChevronDown size={14} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Previous change">
            <ActionIcon size="sm" variant="light" disabled={!hasChanges} onClick={onPreviousChange} aria-label="Go to previous change">
              <HiOutlineChevronLeft size={14} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Next change">
            <ActionIcon size="sm" variant="light" disabled={!hasChanges} onClick={onNextChange} aria-label="Go to next change">
              <HiOutlineChevronRight size={14} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>
    </div>
  );
}
