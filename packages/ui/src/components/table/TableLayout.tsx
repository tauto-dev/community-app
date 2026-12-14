import { Paper } from '@mantine/core';
import type { ReactNode } from 'react';

const TABLE_CLASS = 'w-full text-sm text-left rtl:text-right border-separate border-spacing-0';

/**
 * The tables' frame: a raised card around a plain `<table>` (use `TableHead`,
 * `TableRow`, `TableCell` inside). `framed={false}` drops the card, for a
 * table already inside one (e.g. an `InsightCard`). With a `label`, the
 * scroll area is a named region keyboard users can focus and scroll.
 */
export function TableLayout({
  children,
  useInternalScroll = true,
  framed = true,
  label,
}: {
  children: ReactNode;
  useInternalScroll?: boolean;
  framed?: boolean;
  label?: string;
}) {
  const region = label ? { role: 'region', 'aria-label': label, tabIndex: 0 } : {};
  const table = <table className={TABLE_CLASS}>{children}</table>;
  if (!framed) {
    return (
      <div className="relative overflow-auto" {...region}>
        {table}
      </div>
    );
  }
  return (
    <Paper
      radius="lg"
      shadow="sm"
      className={useInternalScroll ? 'relative overflow-hidden max-h-full flex flex-col' : 'relative overflow-visible'}
    >
      {useInternalScroll ? (
        <div className="overflow-auto flex-1" {...region}>
          {table}
        </div>
      ) : (
        table
      )}
    </Paper>
  );
}
