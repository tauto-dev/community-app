"use client";

import { Menu, ActionIcon, Checkbox, Tooltip, Text, Divider, Indicator } from "@mantine/core";
import { HiOutlineViewBoards } from "react-icons/hi";

interface ColumnPickerProps {
  /** Every column the table can show, in table order. */
  columns: string[];
  /** Display labels, index-matched to `columns`. Falls back to the raw name. */
  columnsAltNames?: string[];
  /** Indices currently displayed. Always contains 0. */
  visibleIndexes: number[];
  onChange: (visibleIndexes: number[]) => void;
  onReset: () => void;
}

/**
 * Column visibility menu.
 *
 * The first column is the row identifier — it carries the entity link, so it
 * is shown as locked rather than offered and then rejected.
 */
export function ColumnPicker({
  columns,
  columnsAltNames,
  visibleIndexes,
  onChange,
  onReset,
}: ColumnPickerProps) {
  const visible = new Set(visibleIndexes);
  const hiddenCount = columns.length - visibleIndexes.length;

  const toggle = (index: number) => {
    const next = new Set(visible);
    if (next.has(index)) {
      next.delete(index);
    } else {
      next.add(index);
    }
    next.add(0);
    onChange([...next].sort((a, b) => a - b));
  };

  return (
    <Menu shadow="md" width={240} position="bottom-end" closeOnItemClick={false} withinPortal>
      <Menu.Target>
        <Tooltip label="Choose columns" withArrow>
          <Indicator
            label={hiddenCount}
            size={16}
            color="violet"
            disabled={hiddenCount === 0}
            offset={4}
          >
            <ActionIcon
              variant="subtle"
              color="violet"
              size={30}
              radius="md"
              aria-label={
                hiddenCount === 0 ? "Choose columns" : `Choose columns — ${hiddenCount} hidden`
              }
            >
              <HiOutlineViewBoards size={17} />
            </ActionIcon>
          </Indicator>
        </Tooltip>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Label>Columns</Menu.Label>
        {columns.map((column, index) => {
          const label = columnsAltNames?.[index] ?? column;
          const isLocked = index === 0;
          const item = (
            <Menu.Item key={column} onClick={() => !isLocked && toggle(index)} disabled={isLocked}>
              <Checkbox
                size="xs"
                color="violet"
                checked={visible.has(index)}
                disabled={isLocked}
                readOnly
                label={<Text size="sm">{label}</Text>}
                aria-label={label}
                // The menu item is the click target. Without this the input
                // handles the click too, so a single tick can be processed
                // twice and cancel itself out.
                styles={{ root: { pointerEvents: "none" } }}
              />
            </Menu.Item>
          );

          return isLocked ? (
            <Tooltip key={column} label="Always shown" withArrow position="left">
              <div>{item}</div>
            </Tooltip>
          ) : (
            item
          );
        })}
        <Divider my={4} />
        <Menu.Item onClick={onReset} disabled={hiddenCount === 0}>
          <Text size="sm">Show all columns</Text>
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
