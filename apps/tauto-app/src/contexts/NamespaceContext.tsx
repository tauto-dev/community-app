/**
 * Namespace Context - Refactored
 * Optimized with memoization and proper typing
 */

'use client';

import { createContext, useContext, useMemo, ReactNode } from 'react';
import type { NamespaceContextValue } from '@/types/entities/namespace.types';

const NamespaceContext = createContext<NamespaceContextValue | undefined>(undefined);

interface NamespaceProviderProps {
  children: ReactNode;
  namespaces: string[];
  currentNamespace?: string | null;
}

export function NamespaceProvider({ 
  children, 
  namespaces,
  currentNamespace = null 
}: NamespaceProviderProps) {
  const value = useMemo<NamespaceContextValue>(
    () => ({
      namespaces,
      currentNamespace,
      isLoading: false,
    }),
    [namespaces, currentNamespace]
  );

  return (
    <NamespaceContext.Provider value={value}>
      {children}
    </NamespaceContext.Provider>
  );
}

/**
 * Hook to access namespace context
 */
export function useNamespaces(): NamespaceContextValue {
  const context = useContext(NamespaceContext);
  
  if (context === undefined) {
    throw new Error('useNamespaces must be used within NamespaceProvider');
  }
  
  return context;
}
