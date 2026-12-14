"use client";

import { Text } from "@mantine/core";
import { HiExclamation } from "react-icons/hi";
import { ErrorDisplayProps } from "./types";

export default function ErrorDisplay({ yamlError }: ErrorDisplayProps) {
  if (!yamlError) return null;

  return (
    <div 
      className="px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800 flex items-start gap-3 motion-safe:animate-reveal-fade-up"
      role="alert"
      aria-live="polite"
    >
      <HiExclamation 
        className="text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" 
        size={18}
        aria-hidden="true"
      />
      <div className="flex-1">
        <Text size="sm" fw={500} className="text-red-800 dark:text-red-300 mb-1">
          Syntax Error
        </Text>
        <Text size="xs" className="text-red-700 dark:text-red-400 font-mono whitespace-pre-wrap">
          {yamlError}
        </Text>
      </div>
    </div>
  );
}
