import ModalLayout from "@/components/ui/layout/Modal";
import { WorkflowDetailView } from "@/components/features/workflows/WorkflowViews";

/** A workflow over the list, in a wide modal (90% of the window): the canvas needs the width. */
export default async function WorkflowModal({ params }: { params: Promise<{ namespace: string; name: string }> }) {
  const { namespace, name: rawName } = await params;
  const name = decodeURIComponent(rawName);
  return (
    <ModalLayout size="90vw" title={name}>
      <WorkflowDetailView namespace={namespace} name={name} />
    </ModalLayout>
  );
}
