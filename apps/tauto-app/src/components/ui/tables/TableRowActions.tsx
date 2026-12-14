"use client";

import { memo, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Group, Transition, ActionIcon, Tooltip, CopyButton } from "@mantine/core";
import { notifyActionResult } from '@/lib/notifications';
import { HiOutlineTrash, HiOutlinePencil, HiOutlineFastForward, HiOutlineLogin, HiOutlineStop, HiOutlineX, HiOutlineArrowNarrowRight, HiOutlineClipboardCopy, HiOutlineCheck, HiOutlineKey } from "react-icons/hi";
import Link from "next/link";
import ConfirmRemove from "@/components/ui/modals/Delete";
import CancelModal from "@/components/ui/modals/CancelModal";
import StopModal from "@/components/ui/modals/StopModal";
import ResetLinkModal from "@/components/ui/modals/ResetLinkModal";
import RunOptionsModal from "@/components/ui/buttons/RunOptionsModal";
import { joinNamespace, rerunRun, runEntity } from "@/server/actions/run.actions";
import { launchWorkflow } from "@/server/actions/workflow.actions";
import { ROUTES } from "@/config/constants";
import type {
  ActionConfig,
  RemoveActionConfig,
  EditActionConfig,
  RunActionConfig,
  JoinActionConfig,
  CancelActionConfig,
  StopActionConfig,
  CopyLinkActionConfig,
  ResetLinkActionConfig,
  TableRowActionsProps,
  ActionButtonProps,
  RunOverrides,
} from "@/types";

// ============================================================================
// Static icons (module scope — stable references for memoized ActionButton)
// ============================================================================

const TRASH_ICON = <HiOutlineTrash size={16} />;
const PENCIL_ICON = <HiOutlinePencil size={16} />;
const FAST_FORWARD_ICON = <HiOutlineFastForward size={16} />;
const LOGIN_ICON = <HiOutlineLogin size={16} />;
const X_ICON = <HiOutlineX size={16} />;
const STOP_ICON = <HiOutlineStop size={16} />;
const KEY_ICON = <HiOutlineKey size={16} />;

// ============================================================================
// Action Button Components
// ============================================================================

const ActionButton = memo(function ActionButton({
  label,
  color,
  icon,
  onClick,
  href,
  loading,
}: ActionButtonProps & { loading?: boolean }) {
  const buttonContent = (
    <ActionIcon
      variant="subtle"
      color={color}
      size="sm"
      radius="sm"
      onClick={onClick}
      aria-label={label}
      loading={loading}
      disabled={loading}
      className="transition-transform duration-150 hover:scale-110"
    >
      {icon}
    </ActionIcon>
  );

  if (href) {
    return (
      <Tooltip label={label} withArrow position="top" openDelay={300}>
        {/* The link is the control: a button nested in a link is invalid and reads twice. */}
        <ActionIcon
          component={Link}
          href={href}
          variant="subtle"
          color={color}
          size="sm"
          radius="sm"
          aria-label={label}
          className="transition-transform duration-150 hover:scale-110"
        >
          {icon}
        </ActionIcon>
      </Tooltip>
    );
  }

  return (
    <Tooltip label={label} withArrow position="top" openDelay={300}>
      {buttonContent}
    </Tooltip>
  );
});

// ============================================================================
// Individual Action Renderers
// ============================================================================

const RemoveAction = memo(function RemoveAction({
  action,
}: {
  action: RemoveActionConfig;
}) {
  const router = useRouter();
  const isInvitation = action.entityGroup === "invitations";
  const isAcceptedInvitation = isInvitation && Boolean(action.invitationAccepted);
  const removeLabel = isAcceptedInvitation ? "Remove invitation" : isInvitation ? "Cancel invitation" : "Delete";

  const handleRemove = useCallback(() => {
    ConfirmRemove(
      action.entityName,
      action.namespace,
      action.entityGroup,
      action.token,
      () => router.refresh(),
      undefined,
      action.invitationAccepted,
    );
  }, [action, router]);

  return (
    <ActionButton
      label={removeLabel}
      color="red"
      icon={TRASH_ICON}
      onClick={handleRemove}
    />
  );
});

const EditAction = memo(function EditAction({
  action,
}: {
  action: EditActionConfig;
}) {
  const href = ROUTES.entityUpdate(action.namespace, action.entityGroup, action.entityName);

  return (
    <ActionButton
      label="Edit"
      color="blue"
      icon={PENCIL_ICON}
      href={href}
    />
  );
});

const RunAction = memo(function RunAction({
  action,
}: {
  action: RunActionConfig;
}) {
  const [isPending, setIsPending] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  // A play with a survey must be asked it first: a bare launch would get a 422.
  const survey = action.survey ?? [];

  const handleRun = useCallback(async (overrides?: RunOverrides) => {
    if (isPending) return;
    setIsPending(true);
    try {
      // Two different operations share this button. On the runs list the row IS a
      // past run, so re-running replays that run's own recorded resources. On the
      // plays list there is no prior run to replay, so it launches the play
      // against its current resources. `target` is only for display: on a run row
      // it names the originating play rather than the run's generated name.
      // A third: on the workflows list it launches the workflow.
      const isRerun = action.entityGroup === 'runs';
      const isWorkflow = action.entityGroup === 'workflows';
      const target = action.play_name ?? action.entityName;
      let result: { success: boolean; error?: string; data?: unknown };
      let runName: string | undefined;
      if (isWorkflow) {
        const launched = await launchWorkflow(action.namespace, target);
        result = launched;
        runName = launched.data ?? undefined;
      } else {
        const ran = isRerun
          ? await rerunRun(action.entityName, action.namespace)
          : await runEntity('plays', target, action.namespace, overrides);
        result = ran;
        runName = ran.data?.run_name;
      }
      const runHref = !runName
        ? ROUTES.entityList(action.namespace, 'runs')
        : isWorkflow
          ? ROUTES.workflowRun(action.namespace, runName)
          : ROUTES.entityGet(action.namespace, 'runs', runName);
      if (result.success) setOptionsOpen(false);
      notifyActionResult(result, {
        successTitle: 'Run started',
        successMessage: (
          <div className="flex flex-col items-start gap-1">
            <span>{target} is now running.</span>
            <Link
              href={runHref}
              className="inline-flex items-center gap-1 rounded-sm py-0.5 text-sm font-medium text-blue-600 underline underline-offset-2 hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-blue-400 dark:hover:text-blue-300"
            >
              {runName ? 'View run' : 'View runs'}
              <HiOutlineArrowNarrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        ),
        errorTitle: 'Run not started',
        errorMessage: `Could not run ${target}. Please try again.`,
      });
    } finally {
      setIsPending(false);
    }
  }, [action, isPending]);
  const handleClick = useCallback(
    () => (survey.length ? setOptionsOpen(true) : handleRun()),
    [survey.length, handleRun],
  );

  return (
    <>
      <ActionButton
        label="Run"
        color="green"
        icon={FAST_FORWARD_ICON}
        onClick={handleClick}
        loading={isPending}
      />
      {survey.length > 0 && (
        <RunOptionsModal
          opened={optionsOpen}
          onClose={() => setOptionsOpen(false)}
          onRun={handleRun}
          entityName={action.entityName}
          pending={isPending}
          locked={action.lockedLaunchOptions}
          survey={survey}
        />
      )}
    </>
  );
});

const JoinAction = memo(function JoinAction({
  action,
}: {
  action: JoinActionConfig;
}) {
  const router = useRouter();

  const handleJoin = useCallback(async () => {
    const result = await joinNamespace(action.token);
    if (notifyActionResult(result, {
      successTitle: 'Joined',
      successMessage: `Successfully joined namespace ${action.namespace}.`,
      errorTitle: 'Join failed',
      errorMessage: `Could not join namespace ${action.namespace}. Please try again.`,
    })) {
      router.replace(`/core/${action.namespace}`);
      router.refresh();
    }
  }, [action, router]);

  return (
    <ActionButton
      label="Join"
      color="violet"
      icon={LOGIN_ICON}
      onClick={handleJoin}
    />
  );
});

const CancelAction = memo(function CancelAction({
  action,
}: {
  action: CancelActionConfig;
}) {
  const router = useRouter();
  const handleCancel = useCallback(() => {
    CancelModal(
      action.play_name,
      action.run_name,
      action.namespace,
      action.entityGroup as 'plays',
      () => router.replace(`/core/${action.namespace}/${action.entityGroup}`),
    );
  }, [action, router]);

  return (
    <ActionButton
      label="Cancel"
      color="orange"
      icon={X_ICON}
      onClick={handleCancel}
    />
  );
});

const StopAction = memo(function StopAction({
  action,
}: {
  action: StopActionConfig;
}) {
  const router = useRouter();
  const handleStop = useCallback(() => {
    StopModal(
      action.run_name,
      action.namespace,
      () => router.replace(`/core/${action.namespace}/runs`),
    );
  }, [action, router]);

  return (
    <ActionButton
      label="Stop"
      color="orange"
      icon={STOP_ICON}
      onClick={handleStop}
    />
  );
});

const CopyLinkAction = memo(function CopyLinkAction({ action }: { action: CopyLinkActionConfig }) {
  return (
    <CopyButton value={action.url}>
      {({ copied, copy }) => (
        <Tooltip label={copied ? "Copied" : "Copy link"} withArrow position="top" openDelay={300}>
          <ActionIcon
            variant="subtle"
            color={copied ? "teal" : "gray"}
            size="sm"
            radius="sm"
            onClick={copy}
            aria-label="Copy link"
            className="transition-transform duration-150 hover:scale-110"
          >
            {copied ? <HiOutlineCheck size={16} /> : <HiOutlineClipboardCopy size={16} />}
          </ActionIcon>
        </Tooltip>
      )}
    </CopyButton>
  );
});

const ResetLinkAction = memo(function ResetLinkAction({ action }: { action: ResetLinkActionConfig }) {
  const [opened, setOpened] = useState(false);
  const open = useCallback(() => setOpened(true), []);
  return (
    <>
      <ActionButton label="Generate reset link" color="gray" icon={KEY_ICON} onClick={open} />
      <ResetLinkModal
        opened={opened}
        onClose={() => setOpened(false)}
        userId={action.userId}
        userName={action.userName}
      />
    </>
  );
});

// ============================================================================
// Action Renderer Factory
// ============================================================================

const renderAction = (action: ActionConfig) => {
  const key = `action-${action.type}`;

  switch (action.type) {
    case "remove":
      return <RemoveAction key={key} action={action} />;
    case "edit":
      return <EditAction key={key} action={action} />;
    case "run":
      return <RunAction key={key} action={action} />;
    case "join":
      return <JoinAction key={key} action={action} />;
    case "cancel":
      return <CancelAction key={key} action={action} />;
    case "stop":
      return <StopAction key={key} action={action} />;
    case "copy-link":
      return <CopyLinkAction key={key} action={action} />;
    case "reset-link":
      return <ResetLinkAction key={key} action={action} />;
    default:
      return null;
  }
};

// ============================================================================
// Slide-in Transition Configuration
// ============================================================================

const slideInFromRight = {
  in: { opacity: 1, transform: "translateX(0)" },
  out: { opacity: 0, transform: "translateX(8px)" },
  common: { transformOrigin: "right" },
  transitionProperty: "transform, opacity",
};

// ============================================================================
// Main Component
// ============================================================================

const TableRowActions = memo(function TableRowActions({
  actions,
  isVisible,
}: TableRowActionsProps) {
  if (actions.length === 0) {
    return null;
  }

  return (
    <div className="relative flex justify-end items-center h-full w-0">
      <Transition
        mounted={isVisible}
        transition={slideInFromRight}
        duration={150}
        timingFunction="ease-out"
      >
        {(styles) => (
          <Group
            gap="xs"
            wrap="nowrap"
            style={styles}
            className="absolute right-0 bg-[color-mix(in_srgb,var(--bg-surface)_95%,transparent)] backdrop-blur-sm px-2 py-1 rounded-md shadow-sm border border-line/50"
          >
            {actions.map((action) => renderAction(action))}
          </Group>
        )}
      </Transition>
    </div>
  );
});

export default TableRowActions;
