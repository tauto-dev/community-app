import type { ReactNode } from 'react';

import { TableHead, TableHeadCell } from './TableCells';
import { TableLayout } from './TableLayout';

export interface DetailItem {
  label: string;
  value: ReactNode;
  /** Beside the label (e.g. a badge). */
  labelExtra?: ReactNode;
}

/** An entity's fields as label/value rows. */
export function DetailTable({ columns, items }: { columns: string[]; items: DetailItem[] }) {
  return (
    <TableLayout useInternalScroll={false}>
      <TableHead>
        {columns.map((column) => (
          <TableHeadCell key={column}>{column}</TableHeadCell>
        ))}
      </TableHead>
      <tbody>
        {items.map(({ label, value, labelExtra }) => (
          <tr
            key={`tr-${label}`}
            className="group hover:bg-brand-50/70 dark:hover:bg-brand-950/20 transition-colors duration-150"
          >
            <td className="px-3 py-2 font-medium text-xs uppercase tracking-wide text-content-secondary w-1/3 border-b border-line">
              <div className="flex items-center gap-2 min-w-0">
                <div className="truncate" title={label}>
                  {label}
                </div>
                {labelExtra}
              </div>
            </td>
            <td className="px-3 py-2 text-sm break-words border-b border-line">{value}</td>
          </tr>
        ))}
      </tbody>
    </TableLayout>
  );
}
