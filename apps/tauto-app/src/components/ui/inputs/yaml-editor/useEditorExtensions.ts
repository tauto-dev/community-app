"use client";

import { useMemo } from "react";
import { Decoration, DecorationSet, EditorView } from "@codemirror/view";
import { StateEffect, StateField, Text as CMText } from "@codemirror/state";

export const errorHighlightEffect = StateEffect.define<number[]>();

const buildErrorDecorations = (doc: CMText, lines: number[]) => {
  // CodeMirror's lineAt(pos) requires pos to be within [0, doc.length].
  // When doc is empty (length=0), lineAt(0) is valid but lineAt(1) is not.
  const totalLines = doc.length === 0 ? 1 : doc.lineAt(doc.length).number;
  const decorations = lines.flatMap((line) => {
    if (!(Number.isFinite(line) && line > 0)) return [];
    const safeLine = Math.min(Math.max(line, 1), totalLines);
    const lineInfo = doc.line(safeLine);
    return [Decoration.line({ class: "cm-error-line" }).range(lineInfo.from)];
  });
  return decorations.length ? Decoration.set(decorations, true) : Decoration.none;
};

export const errorHighlightField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update: (deco, tr) => {
    const mapped = deco.map(tr.changes);
    for (const effect of tr.effects) {
      if (effect.is(errorHighlightEffect)) {
        return buildErrorDecorations(tr.state.doc, effect.value || []);
      }
    }
    return mapped;
  },
  provide: (field) => EditorView.decorations.from(field),
});

export function useEditorExtensions(wrapLines: boolean, themeExtensions: any[]) {
  return useMemo(() => {
    const exts = [...themeExtensions, errorHighlightField];
    if (wrapLines) {
      exts.push(EditorView.lineWrapping);
    }
    return exts;
  }, [themeExtensions, wrapLines]);
}
