import type { NodeProps } from "@xyflow/react";
import {
  Chip,
  Group,
  NumberInput,
  RingProgress,
  SimpleGrid,
  Stack,
  TagsInput,
  Text,
  TextInput,
  UnstyledButton,
} from "@mantine/core";
import {
  HiOutlineCog,
} from "react-icons/hi";
import { HiOutlineNoSymbol, HiOutlineServerStack } from "react-icons/hi2";
import { useState } from "react";
import type { PlayBuilderNodeData } from "@/types";
import ViewNodeShell, { type NodeAction } from "@/components/features/canvas/flow/ViewNodeShell";
import { VERBOSITY_LEVELS, VERBOSITY_SECTION_TABS } from "@/config/verbosity";
import { AnsibleVersionPicker } from "@/components/features/entity/forms/play/AnsibleVersionPicker";

type AnsibleOptionsNodeData = PlayBuilderNodeData & {
  onRemove?: () => void;
};

const tagsToArray = (v: string) =>
  v ? v.split(",").map((t) => t.trim()).filter(Boolean) : [];
const tagsToString = (v: string[]) => v.join(",");

function SectionTabs({
  section,
  setSection,
}: {
  section: "behavior" | "filters" | "perf";
  setSection: (s: "behavior" | "filters" | "perf") => void;
}) {
  return (
    <div className="flex border-b border-line text-xs font-medium">
      {VERBOSITY_SECTION_TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => setSection(tab.key)}
          className={`
            nodrag nopan flex-1 py-2 transition-colors duration-150 text-center
            ${section === tab.key
              ? "text-content-primary dark:text-white"
              : "text-content-muted hover:text-content-secondary"
            }
          `}
          style={{
            borderBottom:
              section === tab.key ? `2px solid ${tab.color}` : "2px solid transparent",
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export default function AnsibleOptionsNode({ data, selected }: NodeProps) {
  const nodeData = data as AnsibleOptionsNodeData;
  const form = nodeData.form;

  const tagsList = tagsToArray(form.values.tags);
  const skipTagsList = tagsToArray(form.values.skip_tags);

  const [section, setSection] = useState<"behavior" | "filters" | "perf">(
    "behavior"
  );

  const actions: NodeAction[] = nodeData.onRemove
    ? [{ label: "Detach options", icon: <HiOutlineNoSymbol size={14} />, color: "orange", onClick: (e) => { e.stopPropagation(); nodeData.onRemove!(); } }]
    : [];

  return (
    <ViewNodeShell
      label="Ansible Options"
      icon={<HiOutlineCog size={14} />}
      accent="teal"
      selected={selected}
      handles={{ source: true }}
      actions={actions}
      subHeader={<SectionTabs section={section} setSection={setSection} />}
    >
      {/* Behavior */}
      {section === "behavior" && (
        <Stack gap="sm">
          <Text size="xs" fw={600} tt="uppercase" c="dimmed">
            Verbosity
          </Text>
          <div className="flex gap-1.5 justify-between">
            {VERBOSITY_LEVELS.map((level) => {
              const isActive = form.values.verbosity === level.value;
              return (
                <UnstyledButton
                  key={level.value}
                  onClick={() => form.setFieldValue("verbosity", level.value)}
                  className={`
                    nopan relative rounded-lg border transition-all duration-150 text-center flex-1 px-1 py-2
                    ${isActive
                      ? "shadow-sm"
                      : "border-line hover:border-line-strong"
                    }
                  `}
                  style={{
                    borderColor: isActive ? level.color : undefined,
                    background: isActive
                      ? `linear-gradient(135deg, color-mix(in srgb, ${level.color} 6%, transparent), color-mix(in srgb, ${level.color} 12%, transparent))`
                      : undefined,
                  }}
                >
                  <RingProgress
                    size={28}
                    thickness={3}
                    roundCaps
                    className="mx-auto"
                    sections={[
                      { value: level.ring, color: isActive ? level.color : "gray.3" },
                    ]}
                    label={
                      <Text
                        size="8px"
                        fw={700}
                        ta="center"
                        style={{ color: isActive ? level.color : undefined }}
                      >
                        {level.value}
                      </Text>
                    }
                  />
                  <Text
                    size="9px"
                    fw={isActive ? 700 : 500}
                    ta="center"
                    mt={2}
                    style={{ color: isActive ? level.color : undefined }}
                  >
                    {level.label}
                  </Text>
                </UnstyledButton>
              );
            })}
          </div>

          <Text size="xs" fw={600} tt="uppercase" c="dimmed" mt={4}>
            Mode
          </Text>
          <Group gap="xs" className="nopan">
            <Chip
              checked={form.values.check_mode}
              onChange={(v) => form.setFieldValue("check_mode", v)}
              color="teal"
              variant="outline"
              radius="md"
              size="xs"
              classNames={{ label: "nopan" }}
            >
              Check
            </Chip>
            <Chip
              checked={form.values.diff_mode}
              onChange={(v) => form.setFieldValue("diff_mode", v)}
              color="cyan"
              variant="outline"
              radius="md"
              size="xs"
              classNames={{ label: "nopan" }}
            >
              Diff
            </Chip>
            <Chip
              checked={form.values.become}
              onChange={(v) => form.setFieldValue("become", v)}
              color="orange"
              variant="outline"
              radius="md"
              size="xs"
              classNames={{ label: "nopan" }}
            >
              Become
            </Chip>
          </Group>

          {nodeData.ansibleVersions && nodeData.ansibleVersions.length > 0 && (
            <div className="pt-2 border-t border-line/60">
              <AnsibleVersionPicker form={form} versions={nodeData.ansibleVersions} size="xs" />
            </div>
          )}
        </Stack>
      )}

      {/* Filters */}
      {section === "filters" && (
        <Stack gap="sm">
            <TagsInput
              label="Tags"
              placeholder="Enter to add"
              size="xs"
              value={tagsList}
              onChange={(next) => form.setFieldValue("tags", tagsToString(next))}
              clearable
              maxTags={10}
              classNames={{ input: "nopan" }}
            />
            <TagsInput
              label="Skip Tags"
              placeholder="Enter to add"
              size="xs"
              value={skipTagsList}
              onChange={(next) => form.setFieldValue("skip_tags", tagsToString(next))}
              clearable
              maxTags={10}
              classNames={{ input: "nopan" }}
            />
          <TextInput
            label="Limit"
            placeholder="host or group"
            size="xs"
            leftSection={<HiOutlineServerStack size={13} />}
            {...form.getInputProps("limit")}
            classNames={{ input: "nopan" }}
          />
        </Stack>
      )}

      {/* Performance */}
      {section === "perf" && (
        <SimpleGrid cols={2} spacing="sm">
          <NumberInput
            label="Forks"
            size="xs"
            min={1}
            max={100}
            {...form.getInputProps("forks")}
            classNames={{ input: "nopan" }}
          />
          <NumberInput
            label="Timeout"
            size="xs"
            min={1}
            max={3600}
            suffix="s"
            {...form.getInputProps("connection_timeout")}
            classNames={{ input: "nopan" }}
          />
        </SimpleGrid>
      )}
    </ViewNodeShell>
  );
}
