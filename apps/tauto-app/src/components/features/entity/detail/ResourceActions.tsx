import DeleteButton from "@/components/ui/buttons/Delete";
import RunButton from "@/components/ui/buttons/Run";
import UpdateAction from "./UpdateAction";
import type { SurveyQuestion } from "@/types";

interface ResourceActionsProps {
  namespace: string;
  name: string;
  entityGroup: string;
  showRunButton: boolean;
  lockedLaunchOptions?: string[];
  survey?: SurveyQuestion[];
}

export default function ResourceActions({
  namespace,
  name,
  entityGroup,
  showRunButton,
  lockedLaunchOptions,
  survey,
}: ResourceActionsProps) {
  return (
    <>
      <UpdateAction namespace={namespace} entityGroup={entityGroup} name={name} />
      {showRunButton && entityGroup === 'plays' && (
        <RunButton
          namespace={namespace}
          entity_group={entityGroup}
          entity_name={name}
          lockedLaunchOptions={lockedLaunchOptions}
          survey={survey}
        />
      )}
      <DeleteButton
        namespace={namespace}
        entity_group={entityGroup}
        entity_name={name}
      />
    </>
  );
}
