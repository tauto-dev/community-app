"use client";

import { useCallback } from "react";
import jsYaml from "js-yaml";
import { YamlErrorDetails } from "./types";

const VALIDATION_DEBOUNCE = 350;

export function useYamlValidation(
  setYamlError: (error: string | null) => void,
  /** What the YAML is, for error messages ("Environment", "Groups") */
  subject = "Environment"
) {
  const getErrorDetails = useCallback((err: any, value: string): YamlErrorDetails => {
    const detectedLines = new Set<number>();

    // Check for marked error positions
    if (err.mark && typeof err.mark.line === "number") {
      detectedLines.add(err.mark.line + 1);
      if (typeof err.mark.column === "number" && err.mark.column === 0 && err.mark.line > 0) {
        detectedLines.add(err.mark.line);
      }
    }

    // Check for line position arrays
    if (Array.isArray(err.linePos)) {
      err.linePos.forEach((pos: { line?: number }) => {
        if (typeof pos?.line === "number") {
          detectedLines.add(pos.line);
        }
      });
    } else if (err.linePos?.start?.line !== undefined && err.linePos?.end?.line !== undefined) {
      for (let l = err.linePos.start.line; l <= err.linePos.end.line; l += 1) {
        detectedLines.add(l);
      }
    }

    // Fallback: derive line from character position
    if (!detectedLines.size && err.pos && Array.isArray(err.pos) && err.pos.length > 0) {
      const offset = err.pos[0];
      const prefix = value.substring(0, offset);
      detectedLines.add(prefix.split("\n").length);
    }

    const lines = Array.from(detectedLines).sort((a, b) => a - b);
    const primaryLine = lines[0];
    const message = primaryLine !== undefined
      ? `${err.reason || err.message} (Line ${primaryLine})`
      : err.reason || err.message;

    return { message, lines };
  }, []);

  const validateYaml = useCallback((value: string): { isValid: boolean; errorLines: number[] } => {
    if (!value.trim()) {
      setYamlError(null);
      return { isValid: true, errorLines: [] };
    }

    try {
      const parsed = jsYaml.load(value);
      // Only comments: no variables, which the API accepts too (vars_yaml.py).
      if (parsed === undefined || parsed === null) {
        setYamlError(null);
        return { isValid: true, errorLines: [] };
      }
      if (typeof parsed !== "object" || Array.isArray(parsed)) {
        const message = `${subject} must be a YAML mapping (key: value pairs), got ${Array.isArray(parsed) ? "a list" : typeof parsed}`;
        setYamlError(message);
        return { isValid: false, errorLines: [] };
      }
      setYamlError(null);
      return { isValid: true, errorLines: [] };
    } catch (err: any) {
      const { message, lines } = getErrorDetails(err, value);
      setYamlError(message);
      return { isValid: false, errorLines: lines };
    }
  }, [getErrorDetails, setYamlError, subject]);

  return { validateYaml, getErrorDetails };
}

export { VALIDATION_DEBOUNCE };
