/**
 * Session management
 * Server-side session utilities with caching
 */

'use server';

import { cache } from 'react';
import { getAuthCookies } from './cookies';
import { createServerLogger } from '@/lib/logger/server';

const logger = createServerLogger('auth-session');

export interface SessionData {
  token: string | undefined;
  expiration: number | undefined;
  username: string | undefined;
  isAuthenticated: boolean;
}

/**
 * Get current session data
 * Cached per-request to avoid multiple cookie reads
 */
export const getSession = cache(async (): Promise<SessionData> => {
  const { token, expiration, username } = await getAuthCookies();
  
  const expirationTimestamp = expiration ? parseInt(expiration, 10) : undefined;
  const currentTime = Date.now();
  
  const isAuthenticated = !!(
    token && 
    expirationTimestamp && 
    currentTime < expirationTimestamp
  );
  
  // Debug logging for auth issues
  if (!isAuthenticated && (token || expiration)) {
    logger.warn({
      hasToken: !!token,
      hasExpiration: !!expiration,
      expirationTimestamp,
      currentTime,
      isExpired: expirationTimestamp ? currentTime >= expirationTimestamp : 'N/A',
    }, 'auth check failed');
  }
  
  return {
    token,
    expiration: expirationTimestamp,
    username,
    isAuthenticated,
  };
});

/**
 * Check if user is authenticated
 * Cached per-request
 */
export const isAuthenticated = cache(async (): Promise<boolean> => {
  const session = await getSession();
  return session.isAuthenticated;
});

/**
 * Get auth token if authenticated
 * Cached per-request
 */
export const getAuthToken = cache(async (): Promise<string | undefined> => {
  const session = await getSession();
  return session.isAuthenticated ? session.token : undefined;
});

/**
 * Get current username if authenticated
 */
export const getCurrentUsername = cache(async (): Promise<string | undefined> => {
  const session = await getSession();
  return session.isAuthenticated ? session.username : undefined;
});


