'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { modals } from '@mantine/modals';
import { toast } from '@/lib/notifications';
import {
  deleteKubernetesCluster,
  testKubernetesConnection,
  toggleKubernetesCluster,
} from '@/server/actions/kubernetes.actions';
import type { KubernetesCluster, KubernetesTestResult, RunnersList } from '@/types';

export type K8sActionType = 'test' | 'delete' | 'toggle';

/** The one action in flight, and the runner it targets (null = the app cluster). */
export interface K8sPendingAction {
  action: K8sActionType;
  runner: string | null;
}

interface UseK8sActionsOptions {
  namespace: string;
  runners?: RunnersList;
}

export function useK8sActions({ namespace, runners }: UseK8sActionsOptions) {
  const router = useRouter();
  const [pending, setPending] = useState<K8sPendingAction | null>(null);
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testResult, setTestResult] = useState<KubernetesTestResult | null>(null);
  // Optimistic enabled flag per runner name, dropped once the server agrees.
  const [optimistic, setOptimistic] = useState<Record<string, boolean>>({});

  const serverRunners = runners?.runners ?? [];
  const stale = Object.keys(optimistic).filter(
    (name) => serverRunners.find((r) => r.name === name)?.enabled === optimistic[name],
  );
  if (stale.length) {
    // Adjusted during render (React's escape hatch for state-on-prop-change) so a
    // stale optimistic value never paints after the server value has caught up.
    const done = new Set(stale);
    setOptimistic((prev) => Object.fromEntries(Object.entries(prev).filter(([n]) => !done.has(n))));
  }

  const isEnabled = useCallback(
    (runner: KubernetesCluster) => optimistic[runner.name] ?? runner.enabled,
    [optimistic],
  );
  const anyEnabled = serverRunners.some(isEnabled);

  const handleTest = useCallback(async (name: string | null) => {
    setTestResult(null);
    setTestModalOpen(true);
    setPending({ action: 'test', runner: name });
    const fallback = 'Connection test failed. Check the API server URL and credentials.';
    try {
      const result = await testKubernetesConnection(namespace, name ?? undefined);
      setTestResult(result?.success && result.data ? result.data : { success: false, message: result?.error ?? fallback });
    } catch (error) {
      setTestResult({ success: false, message: error instanceof Error ? error.message : fallback });
    }
    setPending(null);
  }, [namespace]);

  const forget = useCallback(
    (name: string) => setOptimistic(({ [name]: _, ...rest }) => rest),
    [],
  );

  const deleteRunner = useCallback(async (name: string) => {
    setPending({ action: 'delete', runner: name });
    const fallback = 'Could not remove the runner. Please try again.';
    try {
      const result = await deleteKubernetesCluster(namespace, name);
      if (result?.success) {
        // A runner re-created under this name must not inherit a stale toggle.
        forget(name);
        toast.success({ title: 'Runner removed', message: `Runner "${name}" was removed.` });
        router.refresh();
      } else {
        toast.error({ title: 'Delete failed', message: result?.error ?? fallback });
      }
    } catch (error) {
      toast.error({ title: 'Delete failed', message: error instanceof Error ? error.message : fallback });
    }
    setPending(null);
  }, [namespace, router, forget]);

  const handleDelete = useCallback((name: string) => {
    modals.openConfirmModal({
      title: `Remove runner "${name}"?`,
      centered: true,
      children:
        'Plays pinned to it will run on any available runner instead. Past runs keep its name. ' +
        'Removal is refused while runs are still active on it.',
      labels: { confirm: 'Remove runner', cancel: 'Keep it' },
      confirmProps: { color: 'red' },
      onConfirm: () => void deleteRunner(name),
    });
  }, [deleteRunner]);

  const handleToggle = useCallback(async (runner: KubernetesCluster) => {
    const enabled = !isEnabled(runner);
    setOptimistic((prev) => ({ ...prev, [runner.name]: enabled }));
    setPending({ action: 'toggle', runner: runner.name });
    const fallback = 'Could not toggle the runner. Please try again.';
    const revert = () => forget(runner.name);
    try {
      const result = await toggleKubernetesCluster(namespace, runner.name, enabled);
      if (result?.success) {
        toast.success({
          title: enabled ? `Runner "${runner.name}" enabled` : `Runner "${runner.name}" disabled`,
          message: enabled
            ? 'New runs can be scheduled on this runner.'
            : 'No new runs go to this runner; runs already on it finish there.',
        });
        router.refresh();
      } else {
        revert();
        toast.error({ title: 'Toggle failed', message: result?.error ?? fallback });
      }
    } catch (error) {
      revert();
      toast.error({ title: 'Toggle failed', message: error instanceof Error ? error.message : fallback });
    }
    setPending(null);
  }, [namespace, isEnabled, router, forget]);

  return {
    pending,
    testModalOpen,
    setTestModalOpen,
    testResult,
    isEnabled,
    anyEnabled,
    handleTest,
    handleDelete,
    handleToggle,
  };
}
