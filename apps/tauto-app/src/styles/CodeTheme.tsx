import { EditorView } from '@codemirror/view';
import { HighlightStyle } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';

// Every colour is a CSS variable from the colour config (packages/ui
// colors.config.ts): --code-* syntax roles, switched per scheme by generateRootCss.
const selection = (step: number, pct: number) => `rgb(var(--color-brand-${step}-rgb) / ${pct})`;
const lightColors = { selection: selection(500, 0.2), selectionFocused: selection(500, 0.32) } as const;
const darkColors = { selection: selection(400, 0.25), selectionFocused: selection(400, 0.38) } as const;
const code = (role: string) => `var(--code-${role})`;

/** Syntax highlighting: identical tag mapping in both schemes, colours from --code-*. */
const highlight = () => HighlightStyle.define([
  { tag: t.keyword, color: code('keyword'), fontWeight: "bold" },
  { tag: [t.name, t.deleted, t.character, t.macroName], color: code('name') },
  { tag: t.propertyName, color: code('property') }, // Keys
  { tag: [t.function(t.variableName), t.labelName], color: code('function') },
  { tag: [t.color, t.constant(t.name), t.standard(t.name)], color: code('constant') },
  { tag: [t.definition(t.name), t.separator], color: code('punctuation') },
  { tag: [t.typeName, t.className, t.changed, t.annotation, t.modifier, t.self, t.namespace], color: code('type') },
  { tag: t.number, color: code('number') },
  { tag: [t.operator, t.operatorKeyword, t.url, t.escape, t.regexp, t.link, t.special(t.string)], color: code('punctuation') },
  { tag: [t.meta, t.comment], color: code('comment'), fontStyle: "italic" },
  { tag: t.strong, fontWeight: "bold" },
  { tag: t.emphasis, fontStyle: "italic" },
  { tag: t.strikethrough, textDecoration: "line-through" },
  { tag: t.link, color: code('comment'), textDecoration: "underline" },
  { tag: t.heading, fontWeight: "bold", color: code('heading') },
  { tag: [t.atom, t.bool, t.special(t.variableName)], color: code('bool') }, // Booleans
  { tag: [t.processingInstruction, t.string, t.inserted], color: code('string') }, // Strings
  { tag: t.invalid, color: code('invalid') },
]);

/// The editor theme styles for Light mode.
export const light = EditorView.theme({
  "&": {
    color: "var(--text-secondary)",
    backgroundColor: "var(--bg-surface)",
  },
  ".cm-scroller": {
    backgroundColor: "var(--bg-surface)",
    color: "var(--text-secondary)",
  },
  ".cm-content": {
    caretColor: "var(--text-primary)"
  },
  "&.cm-focused .cm-cursor": {
    borderLeftColor: "var(--text-primary)"
  },
  ".cm-selectionLayer .cm-selectionBackground": {
    backgroundColor: `${lightColors.selection} !important`,
  },
  "&.cm-focused .cm-selectionLayer .cm-selectionBackground": {
    backgroundColor: `${lightColors.selectionFocused} !important`,
  },
  ".cm-line ::selection": {
    backgroundColor: `${lightColors.selectionFocused} !important`,
  },
  ".cm-activeLine ::selection": {
    backgroundColor: `${lightColors.selectionFocused} !important`,
    position: "relative",
    zIndex: 10,
  },
  "::selection": {
    backgroundColor: `${lightColors.selectionFocused} !important`,
  },
  ".cm-gutters": {
    backgroundColor: "var(--bg-surface-2)",
    color: "var(--text-muted)",
    borderRight: "1px solid var(--border-default)"
  },
  ".cm-activeLineGutter": {
    backgroundColor: "transparent"
  },
  ".cm-activeLine": {
    backgroundColor: "transparent",
    borderLeft: "2px solid var(--color-brand-200)",
    paddingLeft: "2px"
  }
}, { dark: false });

/// The highlighting style for Light mode.
export const lightHighlight = highlight();

/// The editor theme styles for Dark mode.
export const dark = EditorView.theme({
  "&": {
    color: "var(--text-primary)",
    backgroundColor: "var(--bg-surface)",
  },
  ".cm-scroller": {
    backgroundColor: "var(--bg-surface)",
    color: "var(--text-primary)",
  },
  ".cm-content": {
    caretColor: "var(--text-primary)"
  },
  "&.cm-focused .cm-cursor": {
    borderLeftColor: "var(--text-primary)"
  },
  ".cm-selectionLayer .cm-selectionBackground": {
    backgroundColor: `${darkColors.selection} !important`,
  },
  "&.cm-focused .cm-selectionLayer .cm-selectionBackground": {
    backgroundColor: `${darkColors.selectionFocused} !important`,
  },
  ".cm-line ::selection": {
    backgroundColor: `${darkColors.selectionFocused} !important`,
  },
  ".cm-activeLine ::selection": {
    backgroundColor: `${darkColors.selectionFocused} !important`,
    position: "relative",
    zIndex: 10,
  },
  "::selection": {
    backgroundColor: `${darkColors.selectionFocused} !important`,
  },
  ".cm-gutters": {
    backgroundColor: "var(--bg-surface-2)",
    color: "var(--text-muted)",
    borderRight: "1px solid var(--border-default)"
  },
  ".cm-activeLineGutter": {
    backgroundColor: "transparent"
  },
  ".cm-activeLine": {
    backgroundColor: "transparent",
    borderLeft: "2px solid var(--color-brand-500)",
    paddingLeft: "2px"
  }
}, { dark: true });

/// The highlighting style for Dark mode.
export const darkHighlight = highlight();

// Error highlight theme for YAML syntax errors
export const errorHighlightTheme = EditorView.baseTheme({
  "& .cm-error-line": {
    backgroundColor: "color-mix(in srgb, var(--color-status-error) 8%, transparent)",
    borderLeft: "3px solid var(--color-status-error)",
    paddingLeft: "0.25rem",
  },
  "& .cm-error-line.cm-activeLine": {
    backgroundColor: "color-mix(in srgb, var(--color-status-error) 8%, transparent)",
    borderLeft: "3px solid var(--color-status-error)",
    paddingLeft: "0.25rem",
    boxShadow: "inset -2px 0 0 var(--color-brand-200)",
  },
  "& .cm-error-line .cm-content": {
    position: "relative",
  },
  "& .cm-error-gutter": {
    color: "var(--color-status-error)",
  },
});

// Base editor chrome theme - only styling that doesn't conflict with theme colors
export const editorChromeTheme = EditorView.baseTheme({
  ".cm-editor": {
    borderRadius: "0.375rem",
  },
  ".cm-scroller": {
    fontFamily: "'JetBrains Mono', 'Fira Code', 'SF Mono', 'Consolas', monospace",
    fontSize: "0.875rem",
    lineHeight: "1.6",
  },
  ".cm-gutters": {
    border: "none",
  },
  ".cm-content": {
    padding: "1rem",
  },
  "&.cm-focused": {
    outline: "none",
  },
});