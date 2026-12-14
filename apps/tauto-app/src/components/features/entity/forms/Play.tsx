"use client";

import { useResourceView } from "@/contexts/ResourceViewContext";
import dynamic from "next/dynamic";
import {
  Text,
  Stack,
  Group,
  SegmentedControl,
  Skeleton,
} from "@mantine/core";
import { useActionState, useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "@mantine/form";
import { Inventory, Project, PlayFormProps, SurveyQuestion } from "@/types";
import { useSurveyImpact } from "./play/SurveyImpactModal";
import { createEntity, updateEntity } from "@/server/actions/entity.actions";
import { useFormNotification } from "@/hooks/useFormNotification";
import { FormActions } from "@/components/ui/forms/FormActions";
import { useModalSize } from "@/components/ui/layout/Modal";
import { playSchema } from "@/lib/validation/schemas";
import { zodResolver } from "@/lib/validation/schemas/resolver";
import { ROUTES } from "@/config/constants";
import { AnsibleExecutionOptions } from "./play/AnsibleExecutionOptions";
import { PlayIdentitySection } from "./play/PlayIdentitySection";
import { PlayInfrastructureSection } from "./play/PlayInfrastructureSection";
import { LaunchLocksSection } from "./play/LaunchLocksSection";
import { SurveySection } from "./play/SurveySection";
import { surveyFieldValue } from "./play/surveyFieldValue";

// Dynamic imports for heavy libraries
const PlayVisualBuilder = dynamic(
  () => import("@/components/features/canvas/builder").then((mod) => ({ default: mod.PlayVisualBuilder })),
  {
    ssr: false,
    loading: () => <Skeleton height={400} radius="md" />,
  }
);

const YamlCodeWindow = dynamic(() => import("@/components/ui/inputs/YamlCodeWindow"), {
  ssr: false,
  loading: () => <Skeleton height={300} radius="md" />,
});

const initialState = {
  success: false,
  error: "",
};

const tagsToArray = (v: string) => (v ? v.split(",").map((t) => t.trim()).filter(Boolean) : []);
const tagsToString = (v: string[]) => v.join(",");

/** Build the Mantine form's initial values, defaulting every field off `initialData`. */
function playFormInitialValues(initialData?: PlayFormProps["initialData"]) {
  return {
    name: initialData?.name ?? "",
    description: initialData?.description ?? "",
    inventory: initialData?.inventory ?? "",
    project: initialData?.project ?? "",
    environment: initialData?.environment ?? "",
    run_on: (initialData?.run_on ?? "auto") as "auto" | "customer" | "tauto",
    ansible_version: initialData?.ansible_version ?? "",
    runner: initialData?.runner ?? "",
    connected_network: initialData?.connected_network ?? "",
    vault_credentials: initialData?.vault_credentials ?? [],
    locked_launch_options: initialData?.locked_launch_options ?? [],
    survey: ((initialData as { survey?: SurveyQuestion[] } | undefined)?.survey ?? []) as SurveyQuestion[],
    verbosity: initialData?.verbosity ?? 0,
    check_mode: initialData?.check_mode ?? false,
    diff_mode: initialData?.diff_mode ?? false,
    tags: initialData?.tags ?? "",
    skip_tags: initialData?.skip_tags ?? "",
    limit: initialData?.limit ?? "",
    forks: initialData?.forks ?? 5,
    become: initialData?.become ?? false,
    connection_timeout: initialData?.connection_timeout ?? 30,
  };
}

/**
 * Non-native form values mirrored into hidden inputs so they submit from either
 * the Form or Visual tab (a disabled <fieldset> drops its own inputs from
 * FormData). Kept outside both view fieldsets.
 */
function PlayHiddenInputs({ values }: { values: ReturnType<typeof playFormInitialValues> }) {
  return (
    <>
      <input type="hidden" name="verbosity" value={values.verbosity} />
      <input type="hidden" name="check_mode" value={values.check_mode ? "true" : "false"} />
      <input type="hidden" name="diff_mode" value={values.diff_mode ? "true" : "false"} />
      <input type="hidden" name="become" value={values.become ? "true" : "false"} />
      <input type="hidden" name="tags" value={values.tags} />
      <input type="hidden" name="skip_tags" value={values.skip_tags} />
      <input type="hidden" name="forks" value={values.forks} />
      <input type="hidden" name="connection_timeout" value={values.connection_timeout} />
      <input type="hidden" name="run_on" value={values.run_on} />
      <input type="hidden" name="runner" value={values.run_on === "customer" ? values.runner : ""} />
      <input type="hidden" name="ansible_version" value={values.ansible_version} />
      <input type="hidden" name="project" value={values.project} />
      <input type="hidden" name="inventory" value={values.inventory} />
      <input type="hidden" name="connected_network" value={values.connected_network ?? ""} />
      <input type="hidden" name="survey" value={surveyFieldValue(values.survey)} />
      {/* One input per value: the API reads a repeated field as a list. */}
      {values.vault_credentials.map((name) => (
        <input key={name} type="hidden" name="vault_credentials" value={name} />
      ))}
      {values.locked_launch_options.map((option) => (
        <input key={option} type="hidden" name="locked_launch_options" value={option} />
      ))}
    </>
  );
}

export default function PlayForm({
  initialData,
  inventories,
  projects,
  connectedNetworks,
  runners,
  vaultCredentials,
  ansibleVersions,
  entityName,
  namespace,
}: PlayFormProps) {
  const [yamlError, setYamlError] = useState<string | null>(null);
  const [view, setView] = useState<"form" | "visual">(useResourceView().view);
  const modalSize = useModalSize();
  const isUpdateForm = !!initialData;
  const inventoriesName = inventories
    ? inventories.map((inventory: Inventory) => inventory.name)
    : [];
  const projectsName = projects
    ? projects.map((project: Project) => project.name)
    : [];

  const form = useForm({
    initialValues: playFormInitialValues(initialData),
    validate: zodResolver(playSchema),
    validateInputOnBlur: true,
  });

  const tagsList = useMemo(() => tagsToArray(form.values.tags), [form.values.tags]);
  const skipTagsList = useMemo(() => tagsToArray(form.values.skip_tags), [form.values.skip_tags]);
  const handleTagsChange = useCallback(
    (tags: string[]) => {
      form.setFieldValue("tags", tagsToString(tags));
    },
    [form]
  );
  const handleSkipTagsChange = useCallback(
    (tags: string[]) => {
      form.setFieldValue("skip_tags", tagsToString(tags));
    },
    [form]
  );

  useEffect(() => {
    if (!modalSize) return;
    modalSize.requestAtLeast("xl");
  }, [modalSize, view]);

  // Changing the survey can break the play's saved launches (workflow steps,
  // schedules): their answers are asked before saving.
  const surveyImpact = useSurveyImpact({
    enabled: isUpdateForm,
    namespace,
    play: entityName || "",
    survey: form.values.survey,
  });

  const [createState, createFormAction] = useActionState(
    (prevState: any, form: FormData) =>
      createEntity({
        prevState: prevState,
        form: form,
        group: "plays",
        namespace: namespace,
      }),
    initialState
  );
  const [updateState, updateFormAction] = useActionState(
    (prevState: any, form: FormData) =>
      updateEntity({
        prevState: prevState,
        form: form,
        group: "plays",
        namespace: namespace,
        name: entityName || "",
      }),
    initialState
  );

  // A successful rename changes the play's URL — redirect there instead of
  // the list page so a modal update doesn't land back on a now-stale
  // (404ing) `get/[oldName]` page via router.back().
  const renamedTo = isUpdateForm ? (updateState as { data?: { renamedTo?: string } })?.data?.renamedTo : undefined;

  useFormNotification(isUpdateForm ? updateState : createState, {
    entity: 'Play',
    action: isUpdateForm ? 'updated' : 'created',
    redirectTo: renamedTo ? ROUTES.entityGet(namespace, "plays", renamedTo) : `/core/${namespace}/plays`,
    forceRedirect: !!renamedTo,
  });

  const formContent = (
    <form
      ref={surveyImpact.formRef}
      action={isUpdateForm ? updateFormAction : createFormAction}
      onSubmit={surveyImpact.onSubmit}
    >
      <PlayHiddenInputs values={form.values} />
      {isUpdateForm && (
        <input type="hidden" name="launch_answers" value={surveyImpact.launchAnswers} />
      )}
      {surveyImpact.modal}

      <Stack gap="lg">
        {/* Editor Mode Toggle */}
        <Group justify="space-between" align="center">
          <Text size="sm" fw={600} c="dimmed">Editor mode</Text>
          <SegmentedControl
            value={view}
            onChange={(next) => setView(next as "form" | "visual")}
            data={[
              { label: "Form", value: "form" },
              { label: "Visual", value: "visual" },
            ]}
          />
        </Group>

        {/* Visual Builder */}
        <div style={{ display: view === "visual" ? "block" : "none" }}>
          <fieldset disabled={view !== "visual"} className="m-0 p-0 border-0">
            <PlayVisualBuilder
              form={form}
              inventories={inventoriesName}
              projects={projectsName}
              ansibleVersions={ansibleVersions}
              connectedNetworks={connectedNetworks}
              runners={runners}
              vaultCredentials={vaultCredentials}
              namespace={namespace}
              isUpdateForm={isUpdateForm}
              yamlError={yamlError}
              setYamlError={setYamlError}
            />
          </fieldset>
        </div>

        {/* Form View */}
        <div style={{ display: view === "form" ? "block" : "none" }}>
          <fieldset disabled={view !== "form"} className="m-0 p-0 border-0">
            <Stack gap="lg">
              <PlayIdentitySection
                form={form}
                projectsName={projectsName}
                inventoriesName={inventoriesName}
              />

              <YamlCodeWindow form={form} yamlError={yamlError} setYamlError={setYamlError} />

              <PlayInfrastructureSection form={form} connectedNetworks={connectedNetworks} runners={runners} vaultCredentials={vaultCredentials} />

                  <AnsibleExecutionOptions
                    form={form}
                    tagsList={tagsList}
                    setTagsList={handleTagsChange}
                    skipTagsList={skipTagsList}
                    setSkipTagsList={handleSkipTagsChange}
                    ansibleVersions={ansibleVersions}
                  />

              <LaunchLocksSection form={form} />

              <SurveySection form={form} />
            </Stack>
          </fieldset>
        </div>

      </Stack>

      <FormActions
        error={(isUpdateForm ? updateState : createState)?.error}
        cancelHref={`/core/${namespace}/plays`}
        submitLabel={isUpdateForm ? "Update Play" : "Create Play"}
        pendingText={isUpdateForm ? "Updating…" : "Creating…"}
        submitDisabled={Boolean(yamlError)}
      />
    </form>
  );

  return formContent;
}
