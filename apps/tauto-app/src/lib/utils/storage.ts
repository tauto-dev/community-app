/**
 * Local storage utilities with type safety
 */

import { LOCAL_STORAGE_KEYS } from '@/config/constants';
import { clientLogger } from '@/lib/logger/client';

/**
 * Set item in localStorage
 */
export function setLocalStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    clientLogger.warn('localStorage set failed', { error: String(error) });
  }
}

/**
 * Remove item from localStorage
 */
export function removeLocalStorage(key: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    window.localStorage.removeItem(key);
  } catch (error) {
    clientLogger.warn('localStorage remove failed', { error: String(error) });
  }
}

/**
 * Set last selected namespace
 */
export function setLastNamespace(namespace: string): void {
  setLocalStorage(LOCAL_STORAGE_KEYS.LAST_NAMESPACE, namespace);
}

/**
 * Clear last selected namespace
 */
export function clearLastNamespace(): void {
  removeLocalStorage(LOCAL_STORAGE_KEYS.LAST_NAMESPACE);
}
