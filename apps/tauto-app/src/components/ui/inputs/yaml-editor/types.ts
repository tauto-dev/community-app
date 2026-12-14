import { UseFormReturnType } from "@mantine/form";

export interface YamlErrorDetails {
  message: string;
  lines: number[];
}

export interface YamlCodeWindowProps {
  form: UseFormReturnType<any>;
  yamlError: string | null;
  setYamlError: (error: string | null) => void;
  compact?: boolean;
  /** Form field the editor reads and submits. Defaults to `environment`. */
  field?: string;
  title?: string;
  placeholder?: string;
}

export interface EditorToolbarProps {
  wrapLines: boolean;
  copied: boolean;
  isFullscreen: boolean;
  onToggleWrap: () => void;
  onFormat: () => void;
  onCopy: () => void;
  onUpload: (file: File | null) => void;
  onDownload: () => void;
  onClear: () => void;
  onToggleFullscreen: () => void;
}

export interface EditorStatusBarProps {
  lineCount: number;
  wrapLines: boolean;
  primaryErrorLine?: number;
}

export interface ErrorDisplayProps {
  yamlError: string;
}

export interface EditorStats {
  lineCount: number;
}
