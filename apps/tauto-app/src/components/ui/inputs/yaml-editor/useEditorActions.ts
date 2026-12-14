"use client";

import { useCallback, useState } from "react";
import jsYaml from "js-yaml";
import { clientLogger } from '@/lib/logger/client';
import { UseFormReturnType } from "@mantine/form";

export function useEditorActions(
  form: UseFormReturnType<any>,
  environmentValue: string,
  validateYaml: (value: string) => { isValid: boolean; errorLines: number[] },
  getErrorDetails: (err: any, value: string) => { message: string; lines: number[] },
  setYamlError: (error: string | null) => void,
  setErrorLines: (lines: number[]) => void,
  field = "environment"
) {
  const [copied, setCopied] = useState(false);

  const handleChange = useCallback((value: string) => {
    form.setFieldValue(field, value);
  }, [field, form]);

  const handleFormat = useCallback(() => {
    try {
      const parsed = jsYaml.load(environmentValue || "");
      const formatted = jsYaml.dump(parsed, { 
        indent: 2, 
        lineWidth: 80, 
        noRefs: true,
        sortKeys: false,
      });
      form.setFieldValue(field, formatted);
      const { errorLines } = validateYaml(formatted);
      setErrorLines(errorLines);
    } catch (err: any) {
      const { message, lines } = getErrorDetails(err, environmentValue || "");
      setYamlError(message);
      setErrorLines(lines);
    }
  }, [environmentValue, field, form, getErrorDetails, validateYaml, setYamlError, setErrorLines]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(environmentValue || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      clientLogger.warn('clipboard copy failed', { error: String(error) });
      setCopied(false);
    }
  }, [environmentValue]);

  const handleClear = useCallback(() => {
    form.setFieldValue(field, "");
    setYamlError(null);
    setErrorLines([]);
  }, [field, form, setYamlError, setErrorLines]);

  const handleUpload = useCallback((file: File | null) => {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        form.setFieldValue(field, content);
        const { errorLines } = validateYaml(content);
        setErrorLines(errorLines);
      }
    };
    reader.onerror = () => {
      clientLogger.warn('file read failed');
    };
    reader.readAsText(file);
  }, [field, form, validateYaml, setErrorLines]);

  const handleDownload = useCallback(() => {
    try {
      const blob = new Blob([environmentValue || ""], { type: "text/yaml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${field}.yml`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      clientLogger.warn('file download failed', { error: String(error) });
    }
  }, [environmentValue, field]);

  return {
    copied,
    handleChange,
    handleFormat,
    handleCopy,
    handleClear,
    handleUpload,
    handleDownload,
  };
}
