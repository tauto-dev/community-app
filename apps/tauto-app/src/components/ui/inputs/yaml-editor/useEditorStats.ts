"use client";

import { EditorStats } from "./types";

export function useEditorStats(environmentValue: string): EditorStats {
  const value = environmentValue || "";
  const lineCount = value ? value.split("\n").length : 0;

  return { lineCount };
}
