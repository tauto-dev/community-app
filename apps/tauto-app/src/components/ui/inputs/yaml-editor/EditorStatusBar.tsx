"use client";

import { EditorStatusBarProps } from "./types";

export default function EditorStatusBar({ 
  lineCount, 
  wrapLines, 
  primaryErrorLine 
}: EditorStatusBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 px-3 py-2 border-t border-line text-xs text-content-muted bg-surface/50">
      <span className="font-mono">Lines: {lineCount || 0}</span>
      <span className="font-mono">Wrap: {wrapLines ? "On" : "Off"}</span>
      {primaryErrorLine && (
        <span className="font-mono text-red-500 dark:text-red-400">
          Issue near line {primaryErrorLine}
        </span>
      )}
    </div>
  );
}
