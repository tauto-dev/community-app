'use client';

import { useCallback, useMemo, useRef, useState, useTransition } from 'react';
import { getTokenPermissionsAction } from '@/server/actions/token.actions';
import type { GranularPermissions } from '@/types/api-token.types';
import type { PermissionsMap } from '@/components/ui/forms/permissions/types';
import { granularToPermissionsMap } from './constants';

export function useTokenPermissions() {
  const [isLoading, startTransition] = useTransition();
  const selectedNamespaceRef = useRef<string | null>(null);
  const [selectedNamespace, setSelectedNamespace] = useState<string | null>(null);
  const [availablePermissions, setAvailablePermissions] =
    useState<GranularPermissions>({});
  const [permissions, setPermissions] = useState<PermissionsMap>({});
  const [loadError, setLoadError] = useState<string | null>(null);

  // Only resources the user has access to; levels above theirs are greyed.
  const allowedFlags = useMemo(() => granularToPermissionsMap(availablePermissions), [availablePermissions]);
  const visiblePermissions = useMemo(() => Object.keys(allowedFlags), [allowedFlags]);

  const selectNamespace = useCallback((namespaceId: string | null) => {
    selectedNamespaceRef.current = namespaceId;
    setSelectedNamespace(namespaceId);
    setAvailablePermissions({});
    setPermissions({});
    setLoadError(null);

    if (!namespaceId) return;

    startTransition(async () => {
      const result = await getTokenPermissionsAction(Number(namespaceId));
      if (selectedNamespaceRef.current !== namespaceId) return;

      if (!result.success || !result.permissions) {
        setLoadError(result.error || 'Could not load token permissions.');
        return;
      }

      setAvailablePermissions(result.permissions);
      setPermissions(
        Object.fromEntries(
          Object.keys(result.permissions).map((resource) => [resource, ''])
        )
      );
    });
  }, []);

  return {
    allowedFlags,
    isLoading,
    loadError,
    permissions,
    selectedNamespace,
    selectNamespace,
    setPermissions,
    visiblePermissions,
  };
}
