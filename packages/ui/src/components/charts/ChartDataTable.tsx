const MAX_ROWS = 100;

export interface ChartDataTableProps {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}

/** Screen-reader-only data equivalent of a chart (WCAG 1.1.1): same numbers, as a real table. */
export function ChartDataTable({ caption, columns, rows }: ChartDataTableProps) {
  const capped = rows.length > MAX_ROWS;
  return (
    <table className="sr-only">
      <caption>{capped ? `${caption} (first ${MAX_ROWS} of ${rows.length})` : caption}</caption>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.slice(0, MAX_ROWS).map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
