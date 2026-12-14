"use client";

import { DetailTable, TableCell as SharedTableCell, TableRow } from '@tauto/ui';
import React, { memo, useMemo, useState, useCallback } from "react";
import { Badge, Tooltip, Checkbox } from "@mantine/core";
import TableRowActions from "@/components/ui/tables/TableRowActions";
import ArrayCell from "@/components/ui/cells/Array";
import type { ActionConfig } from "@/types";

type CellComponent = React.ComponentType<any>;

interface CellsComponentsMap {
  default: CellComponent;
  [key: string]: CellComponent;
}

interface MultipleEntitiesTableRowsProps {
  entity: Record<string, unknown>;
  /** Keys to display as columns (in order) */
  keys: string[];
  subElementsEndpoints?: Record<string, string>;
  cellsComponents: CellsComponentsMap;
  actions?: ActionConfig[];
  /** 0-based index used for stagger entrance animation */
  rowIndex?: number;
  selectable?: boolean;
  /** Why this row can't be selected (its checkbox shows disabled, with this as tooltip). */
  selectDisabledReason?: string;
  selected?: boolean;
  onToggle?: (id: string | number) => void;
}

interface TableCellProps {
  cellKey: string;
  value: unknown;
  entity: Record<string, unknown>;
  CellComponent: CellComponent;
  subElementsEndpoint: string;
}

const TableCell = memo(function TableCell({
  cellKey,
  value,
  entity,
  CellComponent,
  subElementsEndpoint,
}: TableCellProps) {
  return (
    <SharedTableCell key={`td-${cellKey}`}>
      <CellComponent
        value={value}
        entity={entity}
        subElementsEndpoint={subElementsEndpoint}
      />
    </SharedTableCell>
  );
});

const EMPTY_ACTIONS: ActionConfig[] = [];

const MultipleEntitiesTableRows = memo(function MultipleEntitiesTableRows({
  entity,
  keys,
  subElementsEndpoints,
  cellsComponents,
  actions = EMPTY_ACTIONS,
  rowIndex = 0,
  selectable = false,
  selectDisabledReason,
  selected = false,
  onToggle,
}: MultipleEntitiesTableRowsProps) {
  const [isHovered, setIsHovered] = useState(false);
  const hasActions = actions.length > 0;

  const handleMouseEnter = useCallback(() => setIsHovered(true), []);
  const handleMouseLeave = useCallback(() => setIsHovered(false), []);
  // Keyboard users never hover: show the actions while focus is inside the row.
  const [isFocused, setIsFocused] = useState(false);
  const handleFocus = useCallback(() => setIsFocused(true), []);
  const handleBlur = useCallback((e: React.FocusEvent<HTMLTableRowElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setIsFocused(false);
  }, []);

  const handleCheckboxChange = useCallback(() => {
    const id = entity.id as string | number;
    onToggle?.(id);
  }, [entity.id, onToggle]);

  // Memoize the cells to prevent unnecessary re-renders
  const cells = useMemo(
    () =>
      keys.map((key) => {
        const value = entity[key];
        const CellComponent = cellsComponents[key] || cellsComponents.default;
        return (
          <TableCell
            key={`cell-${key}`}
            cellKey={key}
            value={value}
            entity={entity}
            CellComponent={CellComponent}
            subElementsEndpoint={subElementsEndpoints?.[key] ?? ""}
          />
        );
      }),
    [keys, entity, cellsComponents, subElementsEndpoints]
  );

  return (
    <tbody>
      <TableRow
        index={rowIndex}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        {/* Every row of a selectable table keeps this cell, even one that can't be
            selected: a missing cell shifts the row's values one column left. */}
        {selectable && (
          <td
            className="px-3 py-3 border-b border-line [tbody:last-of-type_&]:border-b-0"
            style={{ width: 40, paddingRight: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            {entity.disableActions || selectDisabledReason ? (
              <Tooltip label={selectDisabledReason ?? "This row can't be selected"} withArrow disabled={!selectDisabledReason}>
                <span className="inline-flex">
                  <Checkbox size="xs" checked={false} disabled aria-label="Select row (unavailable)" color="violet" />
                </span>
              </Tooltip>
            ) : (
              <Checkbox
                size="xs"
                checked={selected}
                onChange={handleCheckboxChange}
                aria-label="Select row"
                color="violet"
              />
            )}
          </td>
        )}
        {cells}
        <td className="sticky right-3 z-[1] p-0 w-0 whitespace-nowrap text-right border-b border-line [tbody:last-of-type_&]:border-b-0">
          {hasActions && <TableRowActions actions={actions} isVisible={isHovered || isFocused} />}
        </td>
      </TableRow>
    </tbody>
  );
});

function SingleEntityTable({
  entity,
  columns,
  subElementsEndpoints,
  cellsComponents,
  childRelationKeys,
}: {
  entity: Record<string, any>;
  columns: string[];
  subElementsEndpoints?: Record<string, string>;
  cellsComponents: Record<string, any>;
  childRelationKeys?: string[];
}) {
  const childRelationKeySet = new Set(childRelationKeys ?? []);
  return (
    <DetailTable
      columns={columns}
      items={Object.entries(entity).map(([key, value]) => {
        const CellComponent = cellsComponents[key] || cellsComponents.default;
        const isChildRelation = childRelationKeySet.has(key);
        return {
          label: key,
          labelExtra: isChildRelation && (
            <Tooltip
              label="Child relationship (back-reference): other resources linked to this one. Read-only here."
              withArrow
              position="top-start"
            >
              <Badge size="xs" variant="light" color="violet">
                Child
              </Badge>
            </Tooltip>
          ),
          value: isChildRelation ? (
            <ArrayCell
              value={Array.isArray(value) ? value : value ? [String(value)] : []}
              subElementsEndpoint={subElementsEndpoints?.[key] ?? ""}
            />
          ) : (
            <CellComponent value={value} entity={entity} subElementsEndpoint={subElementsEndpoints?.[key] ?? ""} />
          ),
        };
      })}
    />
  );
}

// Re-export ActionConfig type for external usage
export type { ActionConfig } from "@/types";

export { MultipleEntitiesTableRows, SingleEntityTable };
