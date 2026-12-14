import { useState, type ReactNode } from "react";
import type { NodeProps } from "@xyflow/react";
import { Button, Group, Modal, Stack, Text } from "@mantine/core";
import { HiOutlineClipboardList, HiOutlineCog, HiOutlineLockClosed, HiOutlinePencil } from "react-icons/hi";
import { HiOutlineNoSymbol, HiOutlineServerStack } from "react-icons/hi2";
import type { PlayBuilderNodeData } from "@/types";
import ViewNodeShell, { type AccentColor, type NodeAction } from "@/components/features/canvas/flow/ViewNodeShell";
import { PlayInfrastructureSection } from "@/components/features/entity/forms/play/PlayInfrastructureSection";
import { LaunchLocksSection } from "@/components/features/entity/forms/play/LaunchLocksSection";
import { SurveySection } from "@/components/features/entity/forms/play/SurveySection";
import { playSettingsLines, type PlaySettingsKind, type PlaySettingsValues } from "./play-settings-summary";

/**
 * One kind of play settings as a summary card.
 *
 * Builder (`form` set): Edit opens the form view's own section in a modal, so
 * both views edit the same fields with the same controls.
 * Viewer (`values` set): summary only.
 */
type PlaySettingsNodeData = Partial<PlayBuilderNodeData> & {
  kind: PlaySettingsKind;
  values?: PlaySettingsValues;
  onRemove?: () => void;
} & Record<string, unknown>;

const META: Record<PlaySettingsKind, { label: string; icon: ReactNode; accent: AccentColor }> = {
  "ansible-options": { label: "Ansible Options", icon: <HiOutlineCog size={14} />, accent: "teal" },
  infrastructure: { label: "Infrastructure", icon: <HiOutlineServerStack size={14} />, accent: "blue" },
  "launch-locks": { label: "Locked at launch", icon: <HiOutlineLockClosed size={14} />, accent: "gray" },
  survey: { label: "Survey", icon: <HiOutlineClipboardList size={14} />, accent: "green" },
};

function Editor({ d }: { d: PlaySettingsNodeData }) {
  switch (d.kind) {
    case "infrastructure":
      return (
        <PlayInfrastructureSection
          form={d.form!}
          connectedNetworks={d.connectedNetworks}
          runners={d.runners}
          vaultCredentials={d.vaultCredentials}
        />
      );
    case "launch-locks":
      return <LaunchLocksSection form={d.form!} />;
    case "survey":
      return <SurveySection form={d.form!} />;
    default:
      return null;
  }
}

export default function PlaySettingsNode({ data, selected }: NodeProps) {
  const d = data as PlaySettingsNodeData;
  const [open, setOpen] = useState(false);
  const { label, icon, accent } = META[d.kind];
  const editable = !!d.form && d.kind !== "ansible-options";
  const lines = playSettingsLines(d.kind, (d.form?.values ?? d.values ?? {}) as PlaySettingsValues);

  const actions: NodeAction[] = d.onRemove
    ? [{
        label: `Detach ${label.toLowerCase()}`,
        icon: <HiOutlineNoSymbol size={14} />,
        color: "orange",
        onClick: (e) => { e.stopPropagation(); d.onRemove!(); },
      }]
    : [];

  return (
    <ViewNodeShell label={label} icon={icon} accent={accent} selected={selected} handles={{ source: true }} actions={actions}>
      <Stack gap={4}>
        {lines.map((line, i) => (
          <Text key={line} size="xs" c={i === 0 ? undefined : "dimmed"} fw={i === 0 ? 600 : undefined} truncate>
            {line}
          </Text>
        ))}
        {editable && (
          <Button
            mt={6}
            size="xs"
            variant="light"
            color="gray"
            leftSection={<HiOutlinePencil size={14} />}
            onClick={() => setOpen(true)}
            className="nopan"
            aria-label={`Edit ${label.toLowerCase()}`}
          >
            Edit
          </Button>
        )}
      </Stack>
      {editable && (
        // The modal portals out of the canvas, but React still bubbles its events
        // to React Flow's node wrapper: stop them so clicks and keys stay in the modal.
        <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="contents">
          <Modal opened={open} onClose={() => setOpen(false)} title={label} size="xl" centered>
            <Editor d={d} />
            <Group justify="flex-end" mt="md">
              <Button onClick={() => setOpen(false)}>Done</Button>
            </Group>
          </Modal>
        </div>
      )}
    </ViewNodeShell>
  );
}
