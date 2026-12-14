import type { PaginationMeta } from './api.types';

export interface TableRefreshData<T> {
  items: T[];
  meta?: PaginationMeta;
}

export type TableRefreshAction<T> = () => Promise<TableRefreshData<T>>;
