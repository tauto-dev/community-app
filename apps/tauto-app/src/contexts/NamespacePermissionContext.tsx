'use client';

import { createContext, useContext, useMemo } from 'react';
import type { NamespacePermissionMap } from '@/lib/auth/namespace-permissions';

type PermissionAction = 'read' | 'write' | 'delete';

interface NamespacePermissionContextValue {
  permissions: NamespacePermissionMap;
  has: (resource: string, action: PermissionAction) => boolean;
  hasAny: (resources: string[], action: PermissionAction) => boolean;
}

const NamespacePermissionContext = createContext<NamespacePermissionContextValue | undefined>(undefined);

const ACTION_FLAG: Record<PermissionAction, string> = {
  read: 'r',
  write: 'w',
  delete: 'd',
};

interface ProviderProps {
  permissions: NamespacePermissionMap;
  children: React.ReactNode;
}

export function NamespacePermissionProvider({ permissions, children }: ProviderProps) {
  const value = useMemo<NamespacePermissionContextValue>(() => {
    const has = (resource: string, action: PermissionAction) => {
      const flags = permissions?.[resource] ?? '';
      return flags.includes(ACTION_FLAG[action]);
    };

    const hasAny = (resources: string[], action: PermissionAction) => resources.some((resource) => has(resource, action));

    return {
      permissions,
      has,
      hasAny,
    };
  }, [permissions]);

  return (
    <NamespacePermissionContext.Provider value={value}>
      {children}
    </NamespacePermissionContext.Provider>
  );
}

export function useNamespacePermissions() {
  const context = useContext(NamespacePermissionContext);
  if (!context) {
    return {
      permissions: {},
      has: () => false,
      hasAny: () => false,
    } satisfies NamespacePermissionContextValue;
  }
  return context;
}
