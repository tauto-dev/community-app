"use client";

import CodeMirror from "@uiw/react-codemirror";
import { yaml } from "@codemirror/lang-yaml";
import {
  light,
  lightHighlight,
  dark,
  darkHighlight,
  editorChromeTheme,
} from "@/styles/CodeTheme";
import { syntaxHighlighting } from "@codemirror/language";
import { Paper, Text, Group, CopyButton, ActionIcon, Tooltip } from "@mantine/core";
import { HiOutlineCode, HiOutlineClipboard, HiOutlineCheck } from "react-icons/hi";
import { useTheme } from "@/contexts/ThemeContext";

export default function YamlCodeCell({ value }: { value: string }) {
  const { isDark, isMounted } = useTheme();

  if (!value) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        No content
      </Text>
    );
  }

  const editorIsDark = isMounted ? isDark : false;
  const highlight = editorIsDark ? darkHighlight : lightHighlight;

  return (
    <Paper radius="md" withBorder p={0} className="overflow-hidden">
      <Group
        justify="space-between"
        px="sm"
        py={6}
        className="bg-surface border-b border-line"
      >
        <Group gap="xs">
          <HiOutlineCode size={14} className="text-brand-500 dark:text-brand-400" />
          <Text size="xs" fw={500} c="dimmed">
            YAML
          </Text>
        </Group>
        <CopyButton value={value}>
          {({ copied, copy }) => (
            <Tooltip label={copied ? "Copied!" : "Copy code"} withArrow position="left">
              <ActionIcon
                size="sm"
                variant="subtle"
                color={copied ? "teal" : "gray"}
                onClick={copy}
              >
                {copied ? <HiOutlineCheck size={14} /> : <HiOutlineClipboard size={14} />}
              </ActionIcon>
            </Tooltip>
          )}
        </CopyButton>
      </Group>
      <CodeMirror
        key={editorIsDark ? "yaml-cell-dark" : "yaml-cell-light"}
        value={value}
        minHeight="64px"
        maxHeight="256px"
        height="auto"
        theme={editorIsDark ? dark : light}
        extensions={[yaml(), syntaxHighlighting(highlight), editorChromeTheme]}
        basicSetup={{
          tabSize: 2,
          lineNumbers: true,
          highlightActiveLine: false,
          foldGutter: false,
        }}
        editable={false}
      />
    </Paper>
  );
}
