import ModalLayout from "@/components/ui/layout/Modal";
import { WorkflowModalSkeleton } from "@/components/features/workflows/WorkflowSkeletons";

/** The modal's own loading state: without it the list's skeleton (workflows/loading.tsx) shows on the page. */
export default function Loading() {
  return (
    <ModalLayout size="90vw">
      <WorkflowModalSkeleton />
    </ModalLayout>
  );
}
