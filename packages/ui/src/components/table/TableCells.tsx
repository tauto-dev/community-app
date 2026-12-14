import type { CSSProperties, HTMLAttributes, ReactNode, TdHTMLAttributes } from 'react';

type Align = 'left' | 'right' | 'center';

const TH_CLASS = 'bg-surface-header border-b border-line-header text-brand-700 dark:text-brand-300';
const TD_CLASS = 'px-4 py-3 text-sm font-normal border-b border-line [tbody:last-of-type_&]:border-b-0';

function thStyle(align: Align): CSSProperties {
  return {
    padding: 'var(--space-3) var(--space-4)',
    textAlign: align,
    fontSize: 'var(--text-xs)',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    whiteSpace: 'nowrap',
    position: 'sticky',
    top: 0,
  };
}

/** The sticky header row. */
export function TableHead({ children }: { children: ReactNode }) {
  return (
    <thead className="sticky top-0 z-10">
      <tr>{children}</tr>
    </thead>
  );
}

export function TableHeadCell({
  children,
  align = 'left',
  style,
}: {
  children?: ReactNode;
  align?: Align;
  style?: CSSProperties;
}) {
  return (
    <th scope="col" className={TH_CLASS} style={{ ...thStyle(align), ...style }}>
      {children}
    </th>
  );
}

/** A body row: brand-tinted hover, staggered entrance (`index`, first ten rows). */
export function TableRow({
  children,
  index = 0,
  style,
  ...rest
}: HTMLAttributes<HTMLTableRowElement> & { index?: number }) {
  return (
    <tr
      {...rest}
      className="group hover:bg-brand-50/50 dark:hover:bg-brand-950/20 transition-colors duration-100 motion-safe:animate-row-in"
      style={{ animationDelay: `${Math.min(index, 9) * 38}ms`, ...style }}
    >
      {children}
    </tr>
  );
}

export function TableCell({
  children,
  align,
  className,
  style,
  ...rest
}: Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> & { align?: Align }) {
  return (
    <td
      {...rest}
      className={className ? `${TD_CLASS} ${className}` : TD_CLASS}
      style={{ color: 'var(--text-primary)', textAlign: align, ...style }}
    >
      {children}
    </td>
  );
}
