'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { saveTableColumnsAction } from '@/server/actions/preferences.actions';
import { clientLogger } from '@/lib/logger/client';
import type { TableColumnPreferences } from '@/server/services/api.service';

interface TableColumnsContextValue {
  /** Saved columns for one resource type, or undefined when nothing is saved. */
  getColumns: (entityGroup: string) => string[] | undefined;
  /** Save a selection. "Show everything" is saved as the full column list. */
  setColumns: (entityGroup: string, columns: string[]) => void;
}

const TableColumnsContext = createContext<TableColumnsContextValue | undefined>(undefined);

interface ProviderProps {
  initial: TableColumnPreferences;
  children: React.ReactNode;
}

/**
 * How long to wait after the last toggle before writing to the server.
 *
 * The write is what costs: it revalidates the user-preferences tag, which
 * makes Next refresh the server component tree. Firing that per checkbox
 * click re-renders the table under the user's cursor and makes each toggle
 * feel delayed, so ticking several columns coalesces into one request.
 */
const SAVE_DEBOUNCE_MS = 600;

export function TableColumnsProvider({ initial, children }: ProviderProps) {
  const [preferences, setPreferences] = useState<TableColumnPreferences>(initial);
  const pendingSaves = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  // Nothing should fire after the provider is gone — a save scheduled during
  // navigation would land on an unmounted tree.
  useEffect(() => {
    const timers = pendingSaves.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  const setColumns = useCallback((entityGroup: string, columns: string[]) => {
    // An empty selection is never sent: the API rejects it, and the table
    // always keeps its identifier column anyway.
    if (columns.length === 0) return;

    // Applied synchronously so the checkbox and the table repaint on the
    // click. Nothing here awaits the network.
    setPreferences((current) => ({ ...current, [entityGroup]: columns }));

    const timers = pendingSaves.current;
    const queued = timers.get(entityGroup);
    if (queued) clearTimeout(queued);

    timers.set(
      entityGroup,
      setTimeout(() => {
        timers.delete(entityGroup);
        void saveTableColumnsAction(entityGroup, columns).then((result) => {
          if (!result.success) {
            clientLogger.warn('Failed to save table column selection', {
              entityGroup,
              error: result.error,
            });
          }
        });
      }, SAVE_DEBOUNCE_MS)
    );
  }, []);

  const value = useMemo<TableColumnsContextValue>(
    () => ({
      getColumns: (entityGroup: string) => preferences[entityGroup],
      setColumns,
    }),
    [preferences, setColumns]
  );

  return <TableColumnsContext.Provider value={value}>{children}</TableColumnsContext.Provider>;
}

/**
 * Read/write table column preferences.
 *
 * Falls back to a no-op when no provider is mounted so tables rendered outside
 * the core layout keep working — they simply show every column.
 */
export function useTableColumns(): TableColumnsContextValue {
  const context = useContext(TableColumnsContext);
  if (!context) {
    return {
      getColumns: () => undefined,
      setColumns: () => {},
    } satisfies TableColumnsContextValue;
  }
  return context;
}
