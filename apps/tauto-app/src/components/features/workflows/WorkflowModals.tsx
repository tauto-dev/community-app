import GetRun from "@/components/features/entity/run/Run";
import ModalLayout from "@/components/ui/layout/Modal";
import { getWorkflowRun } from "@/server/services/api.service";
import WorkflowRunView from "./WorkflowRunView";
import { WorkflowModalSkeleton } from "./WorkflowSkeletons";
import { WorkflowDetailView } from "./WorkflowViews";

type ModalParams = { params: Promise<{ namespace: string; name: string }> };

/** A workflow run over any list or canvas, in a modal (intercepting routes share this). */
export async function WorkflowRunModal({ params }: ModalParams) {
  const { namespace, name: rawName } = await params;
  const run = await getWorkflowRun(namespace, decodeURIComponent(rawName));
  return (
    <ModalLayout size="80%" title={run.name}>
      <WorkflowRunView namespace={namespace} run={run} />
    </ModalLayout>
  );
}

/** The modal's own loading state, so the list's skeleton does not show on the page. */
export function WorkflowRunModalLoading() {
  return (
    <ModalLayout size="80%">
      <WorkflowModalSkeleton />
    </ModalLayout>
  );
}

/** A workflow, in a wide modal: the canvas needs the width. */
export async function WorkflowModal({ params }: ModalParams) {
  const { namespace, name: rawName } = await params;
  const name = decodeURIComponent(rawName);
  return (
    <ModalLayout size="90vw" title={name}>
      <WorkflowDetailView namespace={namespace} name={name} />
    </ModalLayout>
  );
}

/** A play run, in the same modal the Runs page uses. */
export async function RunModal({ params }: ModalParams) {
  const { namespace, name } = await params;
  return (
    <ModalLayout size="80%">
      <GetRun namespace={namespace} name={name} />
    </ModalLayout>
  );
}
