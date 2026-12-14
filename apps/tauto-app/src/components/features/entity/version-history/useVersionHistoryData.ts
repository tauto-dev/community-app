import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchVersionDetail, fetchVersions } from '@/server/actions/version.actions';
import { toast } from '@/lib/notifications';
import { clientLogger } from '@/lib/logger/client';
import type { ResourceVersion } from '@/types/entities';
import { VERSION_HISTORY_REDIRECT_MESSAGE } from './VersionHistory.constants';

export const VERSION_DETAIL_LIMIT = 20;
export const VERSION_PAGE_SIZE = 20;

function initialState(key: string) {
  return {
    key, versions: [] as ResourceVersion[], total: 0, loading: true,
    error: null as string | null, canRestore: false, currentRevision: null as number | null,
    comparingRevision: null as number | null, drawerOpened: false, page: 1,
    selectedVersion: undefined as ResourceVersion | undefined,
  };
}

export function useVersionHistoryData(namespace: string, name: string, entityGroup: string, isVersioned: boolean) {
  const activeRequests = useRef(0);
  const key = JSON.stringify([namespace, entityGroup, name]);
  const scope = useMemo(() => ({
    key, active: false, listRequest: 0, selected: null as number | null,
    details: new Map<number, ResourceVersion>(),
    pending: new Map<number, Promise<ResourceVersion | undefined>>(),
  }), [key]);
  const [state, setState] = useState(() => initialState(key));
  // Reset before children render, not after painting another resource's snapshot.
  // React discards this render and re-invokes synchronously once state is set
  // during render, so by the time this line runs state.key === key always.
  if (state.key !== key) setState(initialState(key));
  const page = state.page;

  useEffect(() => {
    scope.active = true;
    return () => {
      scope.active = false;
      scope.listRequest++;
      scope.details.clear();
      scope.pending.clear();
    };
  }, [scope]);

  const loadVersions = useCallback(async () => {
    if (!scope.active) return;
    const request = ++scope.listRequest;
    if (!isVersioned) {
      setState((prev) => ({ ...prev, loading: false }));
      return;
    }
    const current = () => scope.active && request === scope.listRequest;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await fetchVersions(entityGroup, name, namespace, page, VERSION_PAGE_SIZE);
      if (!current()) return;
      if (!result?.success || !result.data) throw new Error(result?.error ?? VERSION_HISTORY_REDIRECT_MESSAGE);
      const data = result.data;
      setState((prev) => ({
        ...prev, versions: data.versions, total: data.total_count,
        canRestore: data.can_restore, currentRevision: data.current_revision, loading: false,
      }));
    } catch (error) {
      if (!current()) return;
      const message = error instanceof Error ? error.message : VERSION_HISTORY_REDIRECT_MESSAGE;
      setState((prev) => ({
        ...prev, versions: [], total: 0, canRestore: false, currentRevision: null, loading: false,
        error: message.includes('NEXT_REDIRECT') ? VERSION_HISTORY_REDIRECT_MESSAGE : message,
      }));
    }
  }, [scope, isVersioned, entityGroup, name, namespace, page]);

  useEffect(() => { void loadVersions(); }, [loadVersions]);

  const ensureRevisionDetail = async (revision: number): Promise<ResourceVersion | undefined> => {
    if (!scope.active) return;
    const cached = scope.details.get(revision);
    if (cached) {
      scope.details.delete(revision);
      scope.details.set(revision, cached);
      return cached;
    }
    const pending = scope.pending.get(revision);
    if (pending) return pending;
    if (activeRequests.current >= VERSION_DETAIL_LIMIT) {
      toast.error({ title: 'Loading revisions', message: 'Please wait for pending revisions and try again.' });
      return;
    }
    activeRequests.current++;
    const request = (async () => {
      try {
        const result = await fetchVersionDetail(entityGroup, name, revision, namespace);
        if (!scope.active) return;
        if (!result.success || !result.data?.version) throw new Error(result.error ?? 'Could not load revision details.');
        const detail = result.data.version;
        scope.details.set(revision, detail);
        while (scope.details.size > VERSION_DETAIL_LIMIT) {
          const oldest = [...scope.details.keys()].find((candidate) => candidate !== scope.selected);
          if (oldest === undefined) break;
          scope.details.delete(oldest);
        }
        return detail;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Could not load revision details.';
        if (scope.active) {
          toast.error({ title: 'Unable to load revision', message });
        } else {
          // Scope switched away before this settled — nothing to show it to,
          // but still record the failure instead of dropping it silently.
          clientLogger.warn('revision detail fetch failed after scope change', { revision, error: message });
        }
      }
    })().finally(() => {
      activeRequests.current--;
      scope.pending.delete(revision);
    });
    scope.pending.set(revision, request);
    return request;
  };

  const openCompare = async (revision: number) => {
    if (!scope.active) return;
    scope.selected = revision;
    setState((prev) => ({ ...prev, comparingRevision: revision, drawerOpened: true, selectedVersion: undefined }));
    const detail = await ensureRevisionDetail(revision);
    if (scope.active && scope.selected === revision) {
      setState((prev) => ({ ...prev, selectedVersion: detail }));
    }
  };
  const setDrawerOpened = (opened: boolean) => {
    if (!opened) scope.selected = null;
    setState((prev) => ({
      ...prev, drawerOpened: opened,
      comparingRevision: opened ? prev.comparingRevision : null,
      selectedVersion: opened ? prev.selectedVersion : undefined,
    }));
  };
  const setPage = (next: number) => {
    scope.listRequest++;
    setState((prev) => ({ ...prev, page: next }));
  };

  return {
    ...state, loadVersions, ensureRevisionDetail, openCompare, setDrawerOpened, setPage,
    isCurrentScope: () => scope.active,
  };
}
