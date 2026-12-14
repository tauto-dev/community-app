import ModalLayout from "@/components/ui/layout/Modal";
import { WorkflowCreateView } from "@/components/features/workflows/WorkflowViews";

/** New workflow over the list, in a wide modal (90% of the window): the canvas needs the width. */
export default async function CreateWorkflowModal({ params }: { params: Promise<{ namespace: string }> }) {
  const { namespace } = await params;
  return (
    <ModalLayout size="90vw" title="New workflow">
      <WorkflowCreateView namespace={namespace} />
    </ModalLayout>
  );
}
