import { Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { cancelRun } from '@/server/actions/run.actions';
import { notifyActionResult } from '@/lib/notifications';

export default function CancelModal(
  play_name: string,
  run_name: string,
  namespace: string,
  entity_group: string,
  onSuccess?: () => void,
) {
  modals.openConfirmModal({
    title: `Cancel ${run_name}`,
    centered: true,
    children: (
      <Text size="sm">
        Are you sure you want to cancel <b>{run_name}</b> ?
      </Text>
    ),
    labels: {
      confirm: "Cancel",
      cancel: (
        <div className="text-content-muted hover:text-content-primary outline-none transition-colors">
          Don&apos;t cancel
        </div>
      ),
    },
    confirmProps: { color: "orange" },
    onConfirm: async () => {
      const result = await cancelRun(entity_group as 'plays', play_name, run_name, namespace);
      if (notifyActionResult(result, {
        successTitle: 'Run cancelled',
        successMessage: `${run_name} has been cancelled.`,
        errorTitle: 'Cancel failed',
        errorMessage: `Could not cancel ${run_name}. It may have already finished.`,
      })) {
        onSuccess?.();
      }
    },
  });
}
