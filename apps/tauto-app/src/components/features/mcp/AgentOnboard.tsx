'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { CopyButton, Popover, Skeleton, Tabs, Tooltip } from '@mantine/core';
import { HiOutlineArrowRight, HiOutlineCheck, HiOutlineClipboardCopy } from 'react-icons/hi';
import { AgentLogo } from '@/components/ui/logos/AgentLogo';
import { type AgentClient } from '@/components/ui/logos/agentClients';
import { ROUTES } from '@/config/constants';
import { CopyCode } from './CopyCode';
import { MCP_CLIENTS, type McpClientId } from './mcp-clients';

const LOGOS: AgentClient[] = ['claude', 'cursor', 'mcp'];
/** Interactive clients only; headless API-token setup lives on the account page. */
const CLIENTS = MCP_CLIENTS.filter((c) => c.id !== 'token');

// One request per page load, shared by every pill on the page. The homepage is
// static, so the URL comes from the running server, never from build-time env.
type McpUrlState = { url: string | null; failed: boolean };
const NOT_LOADED: McpUrlState = { url: null, failed: false };
let urlState = NOT_LOADED;
let loading = false;
const listeners = new Set<() => void>();
function setUrlState(next: McpUrlState) {
  urlState = next;
  listeners.forEach((notify) => notify());
}
function subscribe(notify: () => void) {
  listeners.add(notify);
  if (!loading && !urlState.url) {
    loading = true;
    fetch('/api/v1/mcp-url')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: { url: string }) => setUrlState({ url: data.url, failed: false }))
      .catch(() => setUrlState({ url: null, failed: true }))
      .finally(() => {
        loading = false; // after a failure, the next mount retries
      });
  }
  return () => {
    listeners.delete(notify);
  };
}

/**
 * "Onboard your agent": a pill that opens per-client MCP setup (the same
 * snippets as the account page), plus a copy button for the server URL itself.
 */
export function AgentOnboard({ label = 'Onboard your agent' }: { label?: string }) {
  const { url, failed } = useSyncExternalStore(subscribe, () => urlState, () => NOT_LOADED);
  const [client, setClient] = useState<McpClientId>('claude-code');

  return (
    <div className="inline-flex h-[46px] items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] transition-colors hover:bg-[var(--bg-surface-2)]">
      <Popover position="bottom-start" width={520} shadow="md" radius="md" trapFocus returnFocus withinPortal middlewares={{ flip: false, shift: true }}>
        <Popover.Target>
          <button
            type="button"
            className="flex h-full items-center gap-2.5 rounded-l-md pl-2 pr-3 text-sm font-semibold text-content-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand-600)]"
          >
            <span className="flex -space-x-1.5" aria-hidden="true">
              {LOGOS.map((logo) => (
                <span
                  key={logo}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] text-content-primary"
                >
                  <AgentLogo client={logo} size={14} />
                </span>
              ))}
            </span>
            {label}
          </button>
        </Popover.Target>

        <Popover.Dropdown className="max-w-[calc(100vw-2rem)] p-4">
          <p className="text-sm font-semibold text-content-primary">Connect your AI assistant</p>
          <p className="mt-1 text-sm leading-6 text-content-secondary">
            Tauto speaks MCP. Add the server, then sign in: you choose the namespace and what the assistant may do.
          </p>

          <Tabs value={client} onChange={(v) => v && setClient(v as McpClientId)} variant="pills" radius="md" mt="md">
            <Tabs.List aria-label="AI client" className="flex-nowrap gap-1 overflow-x-auto">
              {CLIENTS.map((c) => (
                <Tabs.Tab key={c.id} value={c.id} className="min-h-9 shrink-0 text-xs">
                  {c.label}
                </Tabs.Tab>
              ))}
            </Tabs.List>
            {CLIENTS.map((c) => {
              const steps = url ? c.steps(url) : [];
              const at = steps.findIndex((s) => s.code);
              const add = steps[at];
              const next = at >= 0 ? steps[at + 1] : undefined;
              return (
                <Tabs.Panel key={c.id} value={c.id} pt="sm">
                  {add?.code ? (
                    <>
                      <CopyCode label={add.code.label} value={add.code.value} />
                      {next && <p className="mt-2 text-xs leading-5 text-content-secondary">Then: {next.body}</p>}
                    </>
                  ) : failed ? (
                    <p className="text-sm text-content-secondary">
                      Couldn’t load the server URL. You’ll find it in your account under AI assistants.
                    </p>
                  ) : (
                    <Skeleton height={92} radius="md" />
                  )}
                </Tabs.Panel>
              );
            })}
          </Tabs>

          <Link
            href={ROUTES.ACCOUNT_MCP}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-brand)] hover:underline"
          >
            Full setup and access controls <HiOutlineArrowRight size={14} aria-hidden="true" />
          </Link>
        </Popover.Dropdown>
      </Popover>

      <span aria-hidden="true" className="h-6 w-px bg-[var(--border-default)]" />
      <CopyButton value={url ?? ''} timeout={2000}>
        {({ copied, copy }) => (
          <Tooltip label={copied ? 'Copied' : 'Copy MCP server URL'} withArrow openDelay={200}>
            <button
              type="button"
              onClick={copy}
              disabled={!url}
              aria-label={copied ? 'Copied MCP server URL' : 'Copy MCP server URL'}
              className="flex h-full w-11 items-center justify-center rounded-r-md text-content-secondary hover:text-content-primary disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand-600)]"
            >
              {copied ? <HiOutlineCheck size={16} aria-hidden="true" /> : <HiOutlineClipboardCopy size={16} aria-hidden="true" />}
            </button>
          </Tooltip>
        )}
      </CopyButton>
    </div>
  );
}
