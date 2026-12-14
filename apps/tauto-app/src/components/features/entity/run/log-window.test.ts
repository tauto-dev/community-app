// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { boundedLogParts, boundLogText, LIVE_LOG_BYTES, LIVE_LOG_LINES } from './log-window';

describe('live log window', () => {
  it('keeps small logs unchanged', () => {
    expect(boundLogText('one\ntwo')).toEqual({ text: 'one\ntwo', truncated: false });
  });

  it('bounds a huge single line by UTF-8 bytes without breaking characters', () => {
    const raw = '🙂'.repeat(LIVE_LOG_BYTES);
    const result = boundLogText(raw);
    expect(new TextEncoder().encode(result.text).length).toBeLessThanOrEqual(LIVE_LOG_BYTES);
    expect(result.text).not.toContain('\uFFFD');
    expect(raw.endsWith(result.text)).toBe(true);
    expect(result.truncated).toBe(true);
  });

  it('bounds rendered lines and retains the newest output', () => {
    const raw = Array.from({ length: LIVE_LOG_LINES * 3 }, (_, n) => `line ${n}`).join('\n');
    const result = boundLogText(raw);
    expect(result.text.split('\n')).toHaveLength(LIVE_LOG_LINES);
    expect(result.text.endsWith(`line ${LIVE_LOG_LINES * 3 - 1}`)).toBe(true);
    expect(result.truncated).toBe(true);
  });

  it('keeps Tauto notices after cluster events in the output tab', () => {
    const raw = 'PLAY [all]\n\nCluster events:\n[2026-01-01T00:00:01Z] Normal Scheduled: ok\n'
      + '\n[Tauto · Stopped by user] Run cancelled from the dashboard.\n'
      + '\n[Tauto · Run failed] The run exited with an error — see the output above.\n';
    const result = boundedLogParts(raw);
    expect(result.cluster).toBe('Cluster events:\n[2026-01-01T00:00:01Z] Normal Scheduled: ok');
    expect(result.container).toContain('[Tauto · Stopped by user]');
    expect(result.container).toContain('[Tauto · Run failed]');
  });

  it('preserves source tabs when legacy combined sections exceed the window', () => {
    const raw = '[VPN Sidecar - vpn]\n' + 'vpn\n'.repeat(2100)
      + '[/VPN Sidecar]\nmain\nCluster events:\n' + 'event\n'.repeat(2100);
    const result = boundedLogParts(raw);
    expect(result.container).toBe('main');
    expect(result.sidecar).toContain('vpn');
    expect(result.cluster).toContain('event');
    expect(result.container).not.toContain('vpn');
    expect(result.container).not.toContain('event');
    for (const text of [result.container, result.sidecar, result.cluster]) {
      expect(text.split('\n').length).toBeLessThanOrEqual(LIVE_LOG_LINES);
    }
    expect(result.truncated).toBe(true);
  });
});
