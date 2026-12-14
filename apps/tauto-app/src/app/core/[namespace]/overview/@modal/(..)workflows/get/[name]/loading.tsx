import ModalLayout from "@/components/ui/layout/Modal";
import { WorkflowModalSkeleton } from "@/components/features/workflows/WorkflowSkeletons";

export default function Loading() {
  return (
    <ModalLayout size="90vw">
      <WorkflowModalSkeleton />
    </ModalLayout>
  );
}
