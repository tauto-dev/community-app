'use client';

import { Paper } from '@mantine/core';
import { HiOutlineServer, HiOutlineShieldCheck, HiOutlineTerminal } from 'react-icons/hi';
import { TerminalPanel } from './TerminalPanel';
import { LogViewerToolbar } from './LogViewerToolbar';
import { LogViewerFooter } from './LogViewerFooter';
import type { LogTab, ParsedLine } from './types';

interface LogViewerProps {
  /** Currently selected tab */
  activeTab: LogTab;
  onTabChange: (tab: LogTab) => void;

  /** Log content */
  logAvailability: { container: boolean; cluster: boolean; sidecar: boolean };
  logSource: 'db' | 'cluster' | 'container';

  /** Parsed lines */
  containerParsedLines: ParsedLine[];
  clusterParsedLines: ParsedLine[];
  sidecarParsedLines: ParsedLine[];
  activeParsedLines: ParsedLine[];
  activeLogs: string;
  activeIsEmpty: boolean;
  matchCount: number;
  totalLineCount: number;

  /** Search */
  search: string;
  onSearchChange: (value: string) => void;

  /** Scroll control */
  autoScroll: boolean;
  onAutoScrollToggle: () => void;

  /** Status */
  liveStatus: { isLive: boolean; isPollingEnabled: boolean; isRefreshing: boolean };
  statusLabel: string;
  statusCssKey: string;
  pollInterval: number;

  /** Run name (for file download) */
  runName: string;
  namespace: string;
  logsTruncated: boolean;
  panelTitle?: string;
  panelDescription?: string;
  bodyHeight?: string;

  /** Refs */
  containerViewportRef: React.RefObject<HTMLDivElement | null>;
  clusterViewportRef: React.RefObject<HTMLDivElement | null>;
  sidecarViewportRef: React.RefObject<HTMLDivElement | null>;

  /** Actions */
  onRefresh: () => void;
}

/**
 * Full log viewer panel: toolbar, terminal body (container/cluster/sidecar tabs), footer.
 */
export function LogViewer({
  activeTab,
  onTabChange,
  logAvailability,
  logSource,
  containerParsedLines,
  clusterParsedLines,
  sidecarParsedLines,
  activeParsedLines,
  activeLogs,
  activeIsEmpty,
  matchCount,
  totalLineCount,
  search,
  onSearchChange,
  autoScroll,
  onAutoScrollToggle,
  liveStatus,
  statusLabel,
  statusCssKey,
  pollInterval,
  runName,
  namespace,
  logsTruncated,
  panelTitle = 'Execution console',
  panelDescription = 'Inspect live container output and Kubernetes events without leaving the run page.',
  bodyHeight = 'clamp(240px, 48vh, 560px)',
  containerViewportRef,
  clusterViewportRef,
  sidecarViewportRef,
  onRefresh,
}: LogViewerProps) {
  const { container: hasContainerLogs, cluster: hasClusterLogs, sidecar: hasSidecarLogs } = logAvailability;
  const { isLive, isPollingEnabled, isRefreshing } = liveStatus;

  return (
    <Paper withBorder radius="xl" className="overflow-hidden border-line shadow-sm">
      <LogViewerToolbar
        panelTitle={panelTitle}
        panelDescription={panelDescription}
        activeTab={activeTab}
        onTabChange={onTabChange}
        hasSidecarLogs={hasSidecarLogs}
        logSource={logSource}
        isLive={isLive}
        isPollingEnabled={isPollingEnabled}
        isRefreshing={isRefreshing}
        statusLabel={statusLabel}
        statusCssKey={statusCssKey}
        search={search}
        onSearchChange={onSearchChange}
        matchCount={matchCount}
        autoScroll={autoScroll}
        onAutoScrollToggle={onAutoScrollToggle}
        onRefresh={onRefresh}
        activeLogs={activeLogs}
        activeIsEmpty={activeIsEmpty}
        runName={runName}
        namespace={namespace}
        logsTruncated={logsTruncated}
      />

      {/* Terminal body — capped height, scroll only inside */}
      <div className="bg-[var(--terminal-bg)]" style={{ position: 'relative', height: bodyHeight }}>
        <div style={{ display: activeTab === 'container' ? 'block' : 'none', position: 'absolute', inset: 0, overflow: 'hidden' }}>
          <TerminalPanel
            lines={containerParsedLines}
            search={search}
            autoScroll={autoScroll && activeTab === 'container'}
            isEmpty={!hasContainerLogs}
            isLive={isLive}
            emptyIcon={<HiOutlineTerminal size={28} className="text-content-muted" />}
            emptyLabel="No container output available."
            viewportRef={containerViewportRef}
          />
        </div>
        <div style={{ display: activeTab === 'cluster' ? 'block' : 'none', position: 'absolute', inset: 0, overflow: 'hidden' }}>
          <TerminalPanel
            lines={clusterParsedLines}
            search={search}
            autoScroll={autoScroll && activeTab === 'cluster'}
            isEmpty={!hasClusterLogs}
            isLive={isLive}
            emptyIcon={<HiOutlineServer size={28} className="text-content-muted" />}
            emptyLabel="No cluster events recorded."
            viewportRef={clusterViewportRef}
          />
        </div>
        <div style={{ display: activeTab === 'sidecar' ? 'block' : 'none', position: 'absolute', inset: 0, overflow: 'hidden' }}>
          <TerminalPanel
            lines={sidecarParsedLines}
            search={search}
            autoScroll={autoScroll && activeTab === 'sidecar'}
            isEmpty={!hasSidecarLogs}
            isLive={isLive}
            emptyIcon={<HiOutlineShieldCheck size={28} className="text-content-muted" />}
            emptyLabel="No VPN sidecar logs available."
            viewportRef={sidecarViewportRef}
          />
        </div>
      </div>

      <LogViewerFooter
        lineCount={activeParsedLines.length}
        filteredFromCount={search.trim() ? totalLineCount : undefined}
        isLive={isLive}
        pollInterval={pollInterval}
        statusLabel={statusLabel}
        statusCssKey={statusCssKey}
      />
    </Paper>
  );
}
