/**
 * Core API types and interfaces
 * Centralized type definitions for all API interactions
 */

import type { components } from './generated/tenant';

export interface APIResponse<T> {
  res: T;
  meta?: PaginationMeta;
  message: string;
  error: string;
  code: number;
}

/** Pagination meta every list endpoint returns (generated from the API). */
export type PaginationMeta = components['schemas']['PageMeta'];

export interface QueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort_by?: string;
  order?: 'asc' | 'desc';
  [key: string]: string | number | undefined;
}

export interface ErrorResponse {
  message: string;
  error: string;
  code: number;
  timestamp?: string;
  /** A string, or a structured payload (e.g. `{ code, message, retryable }`)
   *  whose human text the API also puts in `message`. */
  detail?: string | Record<string, unknown>;
}

export interface SuccessResponse<T> {
  data: T;
  message: string;
  code: number;
}

/**
 * HTTP Methods
 */
export type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * API Request Options
 */
export interface APIRequestOptions extends Omit<RequestInit, 'method'> {
  method?: HTTPMethod;
  params?: Record<string, any>;
  skipAuth?: boolean;
}

/**
 * Form submission states
 */
export interface FormState<T = unknown> {
  success: boolean;
  error: string | null;
  message?: string;
  data?: T;
  fieldErrors?: Record<string, string>;
  /** Stable API error code when the action knows it (e.g. `invitation_invalid`). */
  code?: string;
}

export const initialFormState: FormState = {
  success: false,
  error: null,
  fieldErrors: {},
};

/**
 * Lightweight result type for server actions (delete, run, cancel, stop)
 */
export interface ActionResult<T = unknown> {
  success: boolean;
  error?: string;
  data?: T;
  message?: string;
}
