/**
 * Custom API errors
 */

import type { ErrorResponse } from '@/types/api.types';

export class APIError extends Error {
  constructor(
    public code: number,
    public message: string,
    public error: string,
    public data?: ErrorResponse
  ) {
    super(message);
    this.name = 'APIError';
  }
}

export class ForbiddenError extends APIError {
  constructor(message = 'Forbidden', public namespace?: string) {
    super(403, message, 'FORBIDDEN');
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends APIError {
  constructor(message = 'Resource not found') {
    super(404, message, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends APIError {
  constructor(message = 'Validation failed', data?: ErrorResponse) {
    super(400, message, 'VALIDATION_ERROR', data);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends APIError {
  constructor(message = 'Network error occurred') {
    super(0, message, 'NETWORK_ERROR');
    this.name = 'NetworkError';
  }
}
