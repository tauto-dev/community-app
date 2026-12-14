"use client";

import { useState } from "react";
import { ActionIcon, Button, Tooltip } from "@mantine/core";
import { HiOutlineAdjustments, HiOutlineFastForward } from "react-icons/hi";
import RunOptionsModal from "./RunOptionsModal";
import type { RunOverrides, SurveyQuestion } from "@/types";
import { runEntity } from '@/server/actions/run.actions';
import { notifyActionResult } from '@/lib/notifications';
import { useRouter } from "next/navigation";
import { ROUTES } from '@/config/constants';

interface Props {
  entity_name: string;
  namespace: string;
  entity_group: 'plays';
  /** The play's locked launch options: disabled in the options modal */
  lockedLaunchOptions?: string[];
  /** The play's survey: with one, Run asks it first */
  survey?: SurveyQuestion[];
}

// Stable default: a fresh [] each render would defeat memoised children.
const NONE: never[] = [];

export default function RunButton({
  entity_name,
  namespace,
  entity_group,
  lockedLaunchOptions,
  survey = NONE,
}: Props) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);

  const handleClick = async (overrides?: RunOverrides) => {
    if (isPending) return;
    setIsPending(true);
    try {
      const result = await runEntity(entity_group, entity_name, namespace, overrides);
      if (notifyActionResult(result, {
        successTitle: 'Run started',
        successMessage: `${entity_name} is now running.`,
        errorTitle: 'Run not started',
        errorMessage: `Could not run ${entity_name}. Check that the play and its resources are properly configured.`,
      })) {
        const runName = result.data?.run_name;
        router.push(
          runName
            ? ROUTES.entityGet(namespace, 'runs', runName)
            : ROUTES.entityList(namespace, 'runs')
        );
      }
    } finally {
      setIsPending(false);
    }
  };

  const message = entity_group === "plays" ? "Run" : "Run again";

  return (
    <>
      <Button.Group className="shadow-md hover:shadow-lg transition-shadow duration-200">
        <Button
          onClick={() => (survey.length ? setOptionsOpen(true) : handleClick())}
          size="sm"
          variant="white"
          color="blue"
          rightSection={<HiOutlineFastForward size={16} />}
          loading={isPending}
          disabled={isPending}
        >
          {message}
        </Button>
        <Tooltip label="Run with options">
          <ActionIcon
            onClick={() => setOptionsOpen(true)}
            size={30}
            variant="white"
            color="blue"
            disabled={isPending}
            aria-label="Run with options"
          >
            <HiOutlineAdjustments size={16} />
          </ActionIcon>
        </Tooltip>
      </Button.Group>
      <RunOptionsModal
        opened={optionsOpen}
        onClose={() => setOptionsOpen(false)}
        onRun={(overrides) => handleClick(overrides)}
        entityName={entity_name}
        pending={isPending}
        locked={lockedLaunchOptions}
        survey={survey}
      />
    </>
  );
}
