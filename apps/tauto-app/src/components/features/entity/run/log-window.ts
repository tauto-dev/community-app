import type { RunLogParts } from '@/types/entities/run-log.types';
import { CONTAINER_TIMESTAMP_RE, RUN_TIMEOUT_MARKER } from './log-utils';

export const LIVE_LOG_BYTES = 256 * 1024;
export const LIVE_LOG_LINES = 2000;

export function boundLogText(raw: string): { text: string; truncated: boolean } {
  // Slice before encoding so even a legacy oversized payload needs only a
  // bounded scratch buffer. UTF-8 uses at least one byte per UTF-16 code unit.
  const bytes = new TextEncoder().encode(raw.slice(-LIVE_LOG_BYTES));
  let offset = Math.max(0, bytes.length - LIVE_LOG_BYTES);
  while (offset < bytes.length && ((bytes[offset] ?? 0) & 0xc0) === 0x80) offset++;
  let text = new TextDecoder().decode(bytes.subarray(offset));
  let lineStart = text.length;
  for (let line = 0; line < LIVE_LOG_LINES; line++) {
    lineStart = text.lastIndexOf('\n', lineStart - 1);
    if (lineStart < 0) break;
  }
  if (lineStart >= 0) text = text.slice(lineStart + 1);
  return { text, truncated: text.length < raw.length };
}

function legacyLogParts(raw: string) {
  let truncated = false;
  const tail = (start: number, end: number) => {
    const boundedStart = Math.max(start, end - LIVE_LOG_BYTES);
    const result = boundLogText(raw.slice(boundedStart, end));
    truncated ||= boundedStart > start || result.truncated;
    return result.text.trim();
  };
  const container: string[] = [];
  const cluster: string[] = [];
  const readRange = (start: number, end: number) => {
    if (start >= end) return;
    const headerPattern = /^[ \t]*Cluster events:[ \t]*\r?$/gm;
    headerPattern.lastIndex = start;
    const header = headerPattern.exec(raw);
    if (!header || header.index >= end) {
      container.push(tail(start, end));
      return;
    }
    container.push(tail(start, header.index));
    const afterHeader = header.index + header[0].length;
    // Events end at the next container line or at a Tauto notice / outcome
    // line (the archive puts those after the events) — both belong to Output.
    const boundaryPattern = new RegExp(`${CONTAINER_TIMESTAMP_RE.source}|^\\[Tauto · `, 'gm');
    boundaryPattern.lastIndex = afterHeader;
    const boundary = boundaryPattern.exec(raw);
    const clusterEnd = boundary && boundary.index < end ? boundary.index : end;
    cluster.push(`Cluster events:\n${tail(afterHeader, clusterEnd)}`);
    if (clusterEnd < end) container.push(tail(clusterEnd, end));
  };
  // Locate boundaries on the original text, but only slice bounded tails.
  // Splitting the entire legacy payload into lines first defeats the byte cap.
  const sidecarHeader = /\[VPN Sidecar[^\]]*\]/.exec(raw);
  const sidecarClose = sidecarHeader
    ? raw.indexOf('[/VPN Sidecar]', sidecarHeader.index + sidecarHeader[0].length)
    : -1;
  let sidecar = '';
  if (sidecarHeader && sidecarClose >= 0) {
    const sidecarEnd = sidecarClose + '[/VPN Sidecar]'.length;
    sidecar = tail(sidecarHeader.index, sidecarEnd);
    readRange(0, sidecarHeader.index);
    readRange(sidecarEnd, raw.length);
  } else {
    readRange(0, raw.length);
  }
  return {
    container: container.filter(Boolean).join('\n'),
    cluster: cluster.join('\n'),
    sidecar,
    truncated,
  };
}

export function boundedLogParts(raw: string, parts?: RunLogParts) {
  // Checked on the untruncated source (backend-provided parts, or the raw
  // legacy payload) so a marker outside the bounded tail — e.g. a large
  // post-timeout dump — still surfaces the timeout banner.
  const hasTimeoutNotice = parts
    ? parts.container.includes(RUN_TIMEOUT_MARKER)
      || parts.cluster.includes(RUN_TIMEOUT_MARKER)
      || parts.sidecar.includes(RUN_TIMEOUT_MARKER)
    : raw.includes(RUN_TIMEOUT_MARKER);

  if (parts) {
    const container = boundLogText(parts.container);
    const cluster = boundLogText(parts.cluster);
    const sidecar = boundLogText(parts.sidecar);
    return {
      container: container.text,
      cluster: cluster.text,
      sidecar: sidecar.text,
      truncated: container.truncated || cluster.truncated || sidecar.truncated,
      hasTimeoutNotice,
    };
  }

  // legacyLogParts already bounds each segment internally (via tail()) —
  // bounding again here would be redundant work on already-capped text.
  const legacy = legacyLogParts(raw);
  return {
    container: legacy.container,
    cluster: legacy.cluster,
    sidecar: legacy.sidecar,
    truncated: legacy.truncated,
    hasTimeoutNotice,
  };
}
