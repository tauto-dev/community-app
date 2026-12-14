"use client";

import { Group, Tooltip, ActionIcon, FileButton } from "@mantine/core";
import { HiOutlineDocumentText, HiOutlineMenuAlt2, HiOutlineCode, HiOutlineClipboardCopy, HiCheck, HiOutlineUpload, HiOutlineDownload, HiOutlineTrash, HiOutlineArrowsExpand } from "react-icons/hi";
import { EditorToolbarProps } from "./types";

export default function EditorToolbar({
  wrapLines,
  copied,
  isFullscreen,
  onToggleWrap,
  onFormat,
  onCopy,
  onUpload,
  onDownload,
  onClear,
  onToggleFullscreen,
}: EditorToolbarProps) {
  return (
    <div className="flex items-center justify-between px-3 py-2 border-b border-line bg-surface/50 backdrop-blur-sm">
      {/* Left Section - File Type Indicator */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-2 py-1 rounded bg-surface-2 border border-line">
          <HiOutlineDocumentText className="text-content-muted" size={14} />
          <span className="text-xs font-medium text-content-secondary">YAML</span>
        </div>
      </div>

      {/* Right Section - Action Buttons */}
      <Group gap={4}>
        <Tooltip label={wrapLines ? "Disable Line Wrap" : "Enable Line Wrap"} withArrow position="top">
          <ActionIcon 
            variant="subtle" 
            color={wrapLines ? "violet" : "gray"} 
            onClick={onToggleWrap} 
            size="sm"
            aria-label={wrapLines ? "Disable line wrap" : "Enable line wrap"}
          >
            <HiOutlineMenuAlt2 size={16} />
          </ActionIcon>
        </Tooltip>

        <Tooltip label="Format Code" withArrow position="top">
          <ActionIcon 
            variant="subtle" 
            color="gray" 
            onClick={onFormat} 
            size="sm"
            aria-label="Format YAML code"
          >
            <HiOutlineCode size={16} />
          </ActionIcon>
        </Tooltip>
        
        <Tooltip label={copied ? "Copied!" : "Copy to Clipboard"} withArrow position="top">
          <ActionIcon 
            variant="subtle" 
            color={copied ? "green" : "gray"} 
            onClick={onCopy} 
            size="sm"
            aria-label="Copy to clipboard"
          >
            {copied ? <HiCheck size={16} /> : <HiOutlineClipboardCopy size={16} />}
          </ActionIcon>
        </Tooltip>

        <hr className="w-px h-4 bg-surface-2 mx-1 border-0 shrink-0" />

        <FileButton onChange={onUpload} accept=".yml,.yaml">
          {(props) => (
            <Tooltip label="Upload YAML File" withArrow position="top">
              <ActionIcon 
                {...props} 
                variant="subtle" 
                color="gray" 
                size="sm"
                aria-label="Upload YAML file"
              >
                <HiOutlineUpload size={16} />
              </ActionIcon>
            </Tooltip>
          )}
        </FileButton>

        <Tooltip label="Download YAML" withArrow position="top">
          <ActionIcon 
            variant="subtle" 
            color="gray" 
            onClick={onDownload} 
            size="sm"
            aria-label="Download YAML file"
          >
            <HiOutlineDownload size={16} />
          </ActionIcon>
        </Tooltip>

        <hr className="w-px h-4 bg-surface-2 mx-1 border-0 shrink-0" />

        <Tooltip label="Clear Content" withArrow position="top">
          <ActionIcon 
            variant="subtle" 
            color="red" 
            onClick={onClear} 
            size="sm"
            aria-label="Clear all content"
          >
            <HiOutlineTrash size={16} />
          </ActionIcon>
        </Tooltip>

        <hr className="w-px h-4 bg-surface-2 mx-1 border-0 shrink-0" />

        <Tooltip label={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"} withArrow position="top">
          <ActionIcon 
            variant="subtle" 
            color="gray" 
            onClick={onToggleFullscreen} 
            size="sm"
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            <HiOutlineArrowsExpand size={16} />
          </ActionIcon>
        </Tooltip>
      </Group>
    </div>
  );
}
