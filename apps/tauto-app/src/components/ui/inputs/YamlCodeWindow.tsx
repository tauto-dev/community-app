"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import CodeMirror, { ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { yaml } from "@codemirror/lang-yaml";
import { Text, Group, Badge, Modal } from "@mantine/core";
import { EditorView } from "@codemirror/view";
import {
  light,
  lightHighlight,
  dark,
  darkHighlight,
  editorChromeTheme,
  errorHighlightTheme,
} from "@/styles/CodeTheme";
import { syntaxHighlighting } from "@codemirror/language";
import { HiCheck, HiExclamation } from "react-icons/hi";

import { useTheme } from "@/contexts/ThemeContext";

// Import sub-components
import EditorToolbar from "./yaml-editor/EditorToolbar";
import EditorStatusBar from "./yaml-editor/EditorStatusBar";
import ErrorDisplay from "./yaml-editor/ErrorDisplay";

// Import hooks
import { useYamlValidation, VALIDATION_DEBOUNCE } from "./yaml-editor/useYamlValidation";
import { useEditorActions } from "./yaml-editor/useEditorActions";
import { useEditorExtensions, errorHighlightEffect } from "./yaml-editor/useEditorExtensions";
import { useEditorStats } from "./yaml-editor/useEditorStats";

// Import types
import { YamlCodeWindowProps } from "./yaml-editor/types";

const PLACEHOLDER_YAML = `# Define your Ansible environment variables here
foo: bar
database:
  host: localhost
  port: 5432
...`;

// Stable reference — yaml() takes no reactive input, so recreating it every
// render only defeats useEditorExtensions' own memoization.
const yamlLanguage = yaml();

const FRAME_OK = "border-line shadow-sm hover:border-brand-300 dark:hover:border-brand-600";
const FRAME_ERROR = { borderColor: "var(--color-status-error-border)", boxShadow: "0 0 0 1px var(--color-status-error-border)" };
const FULLSCREEN_SIZE = { minHeight: "auto" };
const INLINE_SIZE = { minHeight: "220px" };

/** Whether the YAML is invalid, valid, or not written yet. */
function YamlStatusBadge({ yamlError, value }: { yamlError?: string | null; value?: string }) {
  const statusCssKey = yamlError ? "error" : value?.trim() ? "success" : "unknown";
  const statusLabel = yamlError ? "Invalid YAML" : value?.trim() ? "Valid YAML" : "Awaiting Input";
  return (
    <Badge
      variant="light"
      size="sm"
      leftSection={yamlError ? <HiExclamation size={12} /> : <HiCheck size={12} />}
      aria-label={statusLabel}
      style={{
        color: `var(--color-status-${statusCssKey}-text)`,
        backgroundColor: `var(--color-status-${statusCssKey}-bg)`,
        borderColor: `var(--color-status-${statusCssKey}-border)`,
      }}
    >
      {statusLabel}
    </Badge>
  );
}

export default function YamlCodeWindow({
  form,
  yamlError,
  setYamlError,
  compact,
  field = "environment",
  title = "Environment Configuration",
  placeholder = PLACEHOLDER_YAML,
}: YamlCodeWindowProps) {
  const environmentValue = form.values[field];
  const [wrapLines, setWrapLines] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [errorLines, setErrorLines] = useState<number[]>([]);
  const editorRef = useRef<ReactCodeMirrorRef>(null);
  const { isDark, isMounted } = useTheme();

  // Custom hooks
  const { validateYaml, getErrorDetails } = useYamlValidation(
    setYamlError,
    field === "environment" ? "Environment" : title
  );
  const { lineCount } = useEditorStats(environmentValue);
  const {
    copied,
    handleChange,
    handleFormat,
    handleCopy,
    handleClear,
    handleUpload,
    handleDownload,
  } = useEditorActions(
    form,
    environmentValue,
    validateYaml,
    getErrorDetails,
    setYamlError,
    setErrorLines,
    field
  );

  // Theme extensions
  // Default to light until mounted to avoid hydration mismatch.
  const editorIsDark = isMounted ? isDark : false;
  const themeExtension = useMemo(() => {
    const highlight = editorIsDark ? darkHighlight : lightHighlight;
    return [yamlLanguage, syntaxHighlighting(highlight), editorChromeTheme, errorHighlightTheme];
  }, [editorIsDark]);

  // CodeMirror owns the textbox role; it only needs the accessible name.
  const labelledExtensions = useMemo(
    () => [...themeExtension, EditorView.contentAttributes.of({ "aria-label": title })],
    [themeExtension, title],
  );
  const extensions = useEditorExtensions(wrapLines, labelledExtensions);

  // Effect: Debounced validation
  useEffect(() => {
    const value = environmentValue || "";
    const timeout = window.setTimeout(() => {
      const { errorLines: lines } = validateYaml(value);
      setErrorLines(lines);
    }, VALIDATION_DEBOUNCE);
    return () => window.clearTimeout(timeout);
  }, [environmentValue, validateYaml]);

  // Effect: Apply error highlights to editor
  useEffect(() => {
    const view = editorRef.current?.view;
    if (!view) return;
    view.dispatch({ effects: errorHighlightEffect.of(errorLines) });
  }, [errorLines]);

  // Computed values
  const primaryErrorLine = errorLines[0];

  const editorCard = (
    <div className={`${compact ? "" : "my-4"} flex flex-col gap-2 ${isFullscreen ? "h-full" : ""}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <Group gap="xs">
          <Text size="sm" fw={600} className="text-content-secondary">
            {title}
          </Text>
          <YamlStatusBadge yamlError={yamlError} value={environmentValue} />
        </Group>
      </div>

      {/* Editor Container */}
      <div
        className={`rounded-lg overflow-hidden border transition-all duration-200 flex flex-col bg-surface ${yamlError ? "" : FRAME_OK} ${isFullscreen ? "flex-1" : ""}`}
        style={yamlError ? FRAME_ERROR : undefined}
      >
        {/* Toolbar */}
        <EditorToolbar
          wrapLines={wrapLines}
          copied={copied}
          isFullscreen={isFullscreen}
          onToggleWrap={() => setWrapLines(!wrapLines)}
          onFormat={handleFormat}
          onCopy={handleCopy}
          onUpload={handleUpload}
          onDownload={handleDownload}
          onClear={handleClear}
          onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
        />

        {/* Editor */}
        <div 
          className={`relative group flex-1 ${isFullscreen ? "h-full" : "resize-y overflow-hidden"}`}
          style={isFullscreen ? FULLSCREEN_SIZE : INLINE_SIZE}
        >
          <CodeMirror
            key={editorIsDark ? "yaml-editor-dark" : "yaml-editor-light"}
            ref={editorRef}
            value={environmentValue}
            placeholder={placeholder}
            height="100%"
            minHeight="100%"
            theme={editorIsDark ? dark : light}
            extensions={extensions}
            onChange={handleChange}
            className="text-sm font-mono h-full"
            basicSetup={{
              tabSize: 2,
              lineNumbers: true,
              highlightActiveLine: true,
              foldGutter: true,
              bracketMatching: true,
              closeBrackets: true,
              autocompletion: true,
            }}
          />
        </div>

        {/* Status Bar */}
        <EditorStatusBar
          lineCount={lineCount}
          wrapLines={wrapLines}
          primaryErrorLine={primaryErrorLine}
        />
      </div>

      {/* Error Display */}
      {yamlError && <ErrorDisplay yamlError={yamlError} />}
    </div>
  );

  return (
    <>
      {!isFullscreen && editorCard}
      <Modal
        fullScreen
        opened={isFullscreen}
        onClose={() => setIsFullscreen(false)}
        title={title}
        styles={{ body: { height: "calc(100dvh - 68px)" } }}
      >
        {isFullscreen && editorCard}
      </Modal>
      <input type="hidden" name={field} value={environmentValue} />
    </>
  );
}
