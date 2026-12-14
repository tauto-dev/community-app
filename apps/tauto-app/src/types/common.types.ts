/**
 * Common types used across the application
 */

/**
 * Base entity interface - all entities extend this
 */
export interface BaseEntity {
  id: number;
  name: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  disableActions?: boolean;
  /** Hides only the Delete row action, unlike disableActions which hides all of them. */
  disableDelete?: boolean;
}

/**
 * Mixin interfaces for optional entity properties
 */
export interface WithNamespace {
  namespace: string;
}

export interface WithToken {
  token?: string;
}

export interface WithDescription {
  description?: string;
}

/**
 * Component prop types
 */
export interface ChildrenProps {
  children: React.ReactNode;
}

export interface ClassNameProps {
  className?: string;
}

/**
 * Route parameters
 */
export interface NamespaceParams {
  namespace: string;
}

export interface EntityParams extends NamespaceParams {
  name: string;
}

/**
 * Sort and filter types
 */
export type SortOrder = 'asc' | 'desc';

export interface SortConfig {
  field: string;
  order: SortOrder;
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
}

/**
 * Status types
 */
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface LoadingState {
  status: Status;
  error?: string;
}
