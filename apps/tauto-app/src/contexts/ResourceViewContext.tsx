'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { saveResourceViewAction } from '@/server/actions/preferences.actions';
import { toast } from '@/lib/notifications';
import { DEFAULT_RESOURCE_VIEW, type ResourceView } from '@/types/resource-view.types';

interface ResourceViewContextValue {
  /** The view resources open in. */
  view: ResourceView;
  /** Apply a new default at once, then save it; a failed save reverts it. */
  setView: (view: ResourceView) => Promise<void>;
}

const ResourceViewContext = createContext<ResourceViewContextValue | undefined>(undefined);

export function ResourceViewProvider({ initial, children }: { initial: ResourceView; children: React.ReactNode }) {
  const [view, setViewState] = useState<ResourceView>(initial);

  const setView = useCallback(
    async (next: ResourceView) => {
      const previous = view;
      if (next === previous) return;
      setViewState(next);
      const result = await saveResourceViewAction(next);
      if (!result.success) {
        setViewState(previous);
        toast.error({ title: 'View not saved', message: result.error ?? 'Please try again.' });
      }
    },
    [view]
  );

  const value = useMemo(() => ({ view, setView }), [view, setView]);
  return <ResourceViewContext.Provider value={value}>{children}</ResourceViewContext.Provider>;
}

/** The saved default view. Outside the provider (stories, tests) it is the form. */
export function useResourceView(): ResourceViewContextValue {
  return (
    useContext(ResourceViewContext) ?? { view: DEFAULT_RESOURCE_VIEW, setView: async () => {} }
  );
}
