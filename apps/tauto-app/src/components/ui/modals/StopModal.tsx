import { Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { stopRun } from "@/server/actions/run.actions";
import { notifyActionResult } from '@/lib/notifications';

export default function StopModal(
  run_name: string,
  namespace: string,
  onSuccess?: () => void,
) {
  modals.openConfirmModal({
    title: `Stop ${run_name}`,
    centered: true,
    children: (
      <Text size="sm">
        Are you sure you want to stop <b>{run_name}</b>? This will terminate the
        running Kubernetes job and mark the run as stopped.
      </Text>
    ),
    labels: {
      confirm: "Stop run",
      cancel: (
        <div className="text-content-muted hover:text-content-primary outline-none transition-colors">
          Keep running
        </div>
      ),
    },
    confirmProps: { color: "orange" },
    onConfirm: async () => {
      const result = await stopRun(run_name, namespace);
      if (notifyActionResult(result, {
        successTitle: 'Run stopped',
        successMessage: `${run_name} has been stopped.`,
        errorTitle: 'Stop failed',
        errorMessage: `Could not stop ${run_name}. It may have already finished.`,
      })) {
        onSuccess?.();
      }
    },
  });
}
