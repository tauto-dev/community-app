'use client';

import { useCallback, useState } from 'react';
import type { Run } from '@/types';
import type { LiveLogResponse } from './types';
import { boundedLogParts } from './log-window';

export function useLogWindow(run: Run) {
  const [window, setWindow] = useState(() => {
    const parts = boundedLogParts(run.stackTrace ?? '', run.log_parts);
    return { ...parts, truncated: Boolean(run.logs_truncated || parts.truncated) };
  });
  const updateLogWindow = useCallback((data: LiveLogResponse) => {
    const parts = boundedLogParts(data.logs ?? '', data.log_parts);
    if (data.log_source === 'cluster' && !parts.cluster && !data.log_parts) {
      parts.cluster = parts.container;
      parts.container = '';
    }
    setWindow({ ...parts, truncated: Boolean(data.truncated || parts.truncated) });
    return parts;
  }, []);
  return {
    containerLogs: window.container,
    clusterLogs: window.cluster,
    sidecarLogs: window.sidecar,
    logsTruncated: window.truncated,
    hasTimeoutNotice: window.hasTimeoutNotice,
    updateLogWindow,
  };
}
