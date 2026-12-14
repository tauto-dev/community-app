"use client";

import { ReactNode } from "react";
import { Checkbox } from "@mantine/core";
import { TableHead, TableHeadCell } from "@tauto/ui";

interface TableHeaderProps {
  children: ReactNode;
  columns: string[];
  columnsAltNames?: string[];
  selectable?: boolean;
  allSelected?: boolean;
  someSelected?: boolean;
  onToggleAll?: () => void;
}

/** Entity table header on the shared cells (packages/ui); the last column aligns right. */
export default function TableHeader({
  children,
  columns,
  columnsAltNames,
  selectable = false,
  allSelected = false,
  someSelected = false,
  onToggleAll,
}: TableHeaderProps) {
  return (
    <>
      <TableHead>
        {selectable && (
          <TableHeadCell style={{ width: 40, paddingRight: 0 }}>
            <Checkbox
              size="xs"
              checked={allSelected}
              indeterminate={someSelected && !allSelected}
              onChange={onToggleAll}
              aria-label="Select all rows"
              color="violet"
            />
          </TableHeadCell>
        )}
        {columns.map((column, index) => (
          <TableHeadCell key={column} align={index === columns.length - 1 ? "right" : "left"}>
            {columnsAltNames?.[index] ?? column}
          </TableHeadCell>
        ))}
      </TableHead>
      {children}
    </>
  );
}
