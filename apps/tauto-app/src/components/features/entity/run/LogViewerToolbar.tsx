'use client';

import {
  ActionIcon,
  Badge,
  Box,
  Divider,
  Group,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Tooltip,
} from '@mantine/core';
import {
  HiOutlineClipboardCopy,
  HiOutlineDownload,
  HiOutlinePause,
  HiOutlinePlay,
  HiOutlineRefresh,
  HiOutlineSearch,
  HiOutlineServer,
  HiOutlineShieldCheck,
  HiOutlineTerminal,
} from 'react-icons/hi';
import type { LogTab } from './types';
import { toast } from '@/lib/notifications';

interface LogViewerToolbarProps {
  panelTitle: string;
  panelDescription: string;
  activeTab: LogTab;
  onTabChange: (tab: LogTab) => void;
  hasSidecarLogs: boolean;
  logSource: 'db' | 'cluster' | 'container';
  isLive: boolean;
  isPollingEnabled: boolean;
  isRefreshing: boolean;
  statusLabel: string;
  statusCssKey: string;
  search: string;
  onSearchChange: (value: string) => void;
  matchCount: number;
  autoScroll: boolean;
  onAutoScrollToggle: () => void;
  onRefresh: () => void;
  activeLogs: string;
  activeIsEmpty: boolean;
  runName: string;
  namespace: string;
  logsTruncated: boolean;
}

const TAB_LABEL: Record<LogTab, string> = { cluster: 'Cluster', sidecar: 'Sidecar', container: 'Container' };

/** Title and description, then the live, source and run status badges. */
function LogViewerHeading({
  title,
  description,
  truncated,
  live,
  logSource,
  statusLabel,
  statusCssKey,
}: {
  title: React.ReactNode;
  description: React.ReactNode;
  truncated: boolean;
  live: boolean;
  logSource: LogViewerToolbarProps['logSource'];
  statusLabel?: LogViewerToolbarProps['statusLabel'];
  statusCssKey: LogViewerToolbarProps['statusCssKey'];
}) {
  return (
    <Group justify="space-between" align="flex-start" wrap="wrap" gap="sm">
      <div className="min-w-0">
        <Text fw={700} size="sm">
          {title}
        </Text>
        <Text size="xs" c="dimmed">
          {description}
        </Text>
        {truncated && (
          <Text size="xs" c="dimmed" role="status">
            Showing recent output only. Search and copy use this window; download includes the full log.
          </Text>
        )}
      </div>
      <Group gap="xs">
        {live && (
          <Badge size="xs" color="violet" variant="dot">Live stream</Badge>
        )}
        <Badge size="xs" color={logSource === 'cluster' ? 'orange' : 'gray'} variant="light">
          Source {logSource}
        </Badge>
        {statusLabel && (
          <Badge size="xs" variant="light" style={{ color: `var(--color-status-${statusCssKey}-text)`, backgroundColor: `var(--color-status-${statusCssKey}-bg)`, borderColor: `var(--color-status-${statusCssKey}-border)` }}>
            {statusLabel}
          </Badge>
        )}
      </Group>
    </Group>
  );
}

/**
 * Log viewer toolbar: title, live/source/status badges, tab switcher,
 * search, and the scroll/refresh/copy/download action row.
 */
export function LogViewerToolbar({
  panelTitle,
  panelDescription,
  activeTab,
  onTabChange,
  hasSidecarLogs,
  logSource,
  isLive,
  isPollingEnabled,
  isRefreshing,
  statusLabel,
  statusCssKey,
  search,
  onSearchChange,
  matchCount,
  autoScroll,
  onAutoScrollToggle,
  onRefresh,
  activeLogs,
  activeIsEmpty,
  runName,
  namespace,
  logsTruncated,
}: LogViewerToolbarProps) {
  const canShowLogActions = !activeIsEmpty;

  const handleCopyLogs = async () => {
    await navigator.clipboard.writeText(activeLogs || '');
    const label = TAB_LABEL[activeTab];
    toast.success({
      title: 'Copied',
      message: `${label} visible logs copied.`,
    });
  };

  const downloadUrl = `/api/v1/runs/${encodeURIComponent(runName)}/logs?namespace=${encodeURIComponent(namespace)}&download=1`;

  return (
    <Box px="md" py="sm" className="border-b border-line bg-surface/70">
      <Stack gap="sm">
        <LogViewerHeading
          title={panelTitle}
          description={panelDescription}
          truncated={logsTruncated}
          live={isLive && isPollingEnabled}
          logSource={logSource}
          statusLabel={isLive ? undefined : statusLabel}
          statusCssKey={statusCssKey}
        />

        <Group justify="space-between" align="center" wrap="wrap" gap="sm">
          <Group gap="sm" className="shrink-0">
            <SegmentedControl
              value={activeTab}
              onChange={(value) => onTabChange(value as LogTab)}
              size="xs"
              radius="md"
              data={[
                {
                  value: 'container',
                  label: (
                    <Group gap={6} wrap="nowrap" align="center">
                      <HiOutlineTerminal size={14} />
                      <span>Container Output</span>
                    </Group>
                  ),
                },
                {
                  value: 'cluster',
                  label: (
                    <Group gap={6} wrap="nowrap" align="center">
                      <HiOutlineServer size={14} />
                      <span>Cluster Events</span>
                    </Group>
                  ),
                },
                ...(hasSidecarLogs
                  ? [
                      {
                        value: 'sidecar',
                        label: (
                          <Group gap={6} wrap="nowrap" align="center">
                            <HiOutlineShieldCheck size={14} />
                            <span>Sidecar</span>
                          </Group>
                        ),
                      },
                    ]
                  : []),
              ]}
            />
          </Group>

          <Group gap={6} className="w-full sm:w-auto" wrap="wrap">
            <TextInput
              value={search}
              onChange={(event) => onSearchChange(event.currentTarget.value)}
              placeholder="Search visible logs…"
              leftSection={<HiOutlineSearch size={14} />}
              rightSection={
                search.trim() ? (
                  <Badge size="xs" variant="filled" color="violet" radius="sm">
                    {matchCount}
                  </Badge>
                ) : undefined
              }
              size="xs"
              className="min-w-[220px] flex-1 sm:flex-none"
              aria-label="Search visible logs"
            />
            <Tooltip label={autoScroll ? 'Pause auto-scroll' : 'Resume auto-scroll'}>
              <ActionIcon
                variant={autoScroll ? 'filled' : 'default'}
                color="violet"
                size="md"
                onClick={onAutoScrollToggle}
                aria-label={autoScroll ? 'Pause auto-scroll' : 'Resume auto-scroll'}
              >
                {autoScroll ? <HiOutlinePause size={14} /> : <HiOutlinePlay size={14} />}
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Refresh logs">
              <ActionIcon
                variant="default"
                size="md"
                onClick={onRefresh}
                loading={isRefreshing}
                aria-label="Refresh logs"
              >
                <HiOutlineRefresh size={14} />
              </ActionIcon>
            </Tooltip>

            <Divider orientation="vertical" className="hidden h-5 self-center sm:block" />

            <Tooltip label={canShowLogActions ? 'Copy visible logs' : 'No logs to copy'}>
              <ActionIcon
                variant="subtle"
                size="md"
                onClick={handleCopyLogs}
                disabled={!canShowLogActions}
                aria-label="Copy visible logs"
              >
                <HiOutlineClipboardCopy size={14} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label={canShowLogActions ? 'Download full log (all sources)' : 'No logs to download'}>
              <ActionIcon
                component="a"
                href={canShowLogActions ? downloadUrl : undefined}
                download={canShowLogActions || undefined}
                onClick={canShowLogActions ? undefined : (event) => event.preventDefault()}
                variant="subtle"
                size="md"
                aria-label="Download full log"
              >
                <HiOutlineDownload size={14} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>
      </Stack>
    </Box>
  );
}
