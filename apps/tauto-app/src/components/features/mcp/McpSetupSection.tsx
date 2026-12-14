'use client';

import { useState } from 'react';
import { Anchor, Tabs } from '@mantine/core';
import {
  HiOutlineArrowRight,
  HiOutlineCheckCircle,
  HiOutlineDocumentSearch,
  HiOutlinePlay,
  HiOutlineSearch,
  HiOutlineTerminal,
} from 'react-icons/hi';
import { CopyCode } from './CopyCode';
import { MCP_CLIENTS, type McpClientId } from './mcp-clients';

// Brand = read-only reach; amber = the one capability that acts on real hosts.
const READ_ICON = 'text-brand-600 dark:text-brand-300';
const RISK_ICON = 'text-amber-600 dark:text-amber-400';
const CAPABILITIES = [
  { icon: HiOutlineSearch, verb: 'Find', text: 'plays, projects, inventories and hosts', tone: READ_ICON },
  { icon: HiOutlineDocumentSearch, verb: 'Inspect', text: 'a play before running it', tone: READ_ICON },
  { icon: HiOutlinePlay, verb: 'Run', text: 'stop or rerun plays, with your go-ahead', tone: RISK_ICON },
  { icon: HiOutlineTerminal, verb: 'Debug', text: 'a run from its logs', tone: READ_ICON },
];

const CONTROLS = [
  'Only what you grant, never more than your role allows',
  'Its tools never create, edit or delete resources or credentials',
  'One namespace per connection; add another connection for another namespace',
  'Change a connection’s access anytime in API Tokens → Edit access',
  'Clients confirm before running or stopping a play',
];

/** AI assistants (MCP) setup: server URL, per-client steps, and what access means. */
export function McpSetupSection({ mcpUrl }: { mcpUrl: string }) {
  const [client, setClient] = useState<McpClientId>('claude-code');

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="min-w-0 space-y-6">
        <CopyCode label="Server URL" value={mcpUrl} tone="brand" />

        <div>
          <h3 id="mcp-client-heading" className="text-sm font-semibold text-content-primary">
            Set up your client
          </h3>
          <Tabs
            value={client}
            onChange={(value) => value && setClient(value as McpClientId)}
            variant="pills"
            radius="md"
            mt="sm"
          >
            {/* One row; scrolls sideways on narrow screens instead of wrapping into ragged rows. */}
            <Tabs.List aria-labelledby="mcp-client-heading" className="flex-nowrap gap-1 overflow-x-auto">
              {MCP_CLIENTS.map((c) => (
                <Tabs.Tab key={c.id} value={c.id} className="min-h-10 shrink-0">
                  {c.label}
                </Tabs.Tab>
              ))}
            </Tabs.List>

            {MCP_CLIENTS.map((c) => (
              <Tabs.Panel key={c.id} value={c.id} pt="lg">
                <ol className="space-y-6">
                  {c.steps(mcpUrl).map((step, index) => (
                    <li key={step.title} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
                      <span
                        aria-hidden="true"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold tabular-nums text-brand-700 dark:bg-brand-900/60 dark:text-brand-200"
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0 pt-0.5">
                        <p className="text-sm font-medium text-content-primary">{step.title}</p>
                        <p className="mt-1 text-sm leading-6 text-content-secondary">{step.body}</p>
                        {step.code && (
                          <div className="mt-3">
                            <CopyCode label={step.code.label} value={step.code.value} />
                          </div>
                        )}
                        {step.link && (
                          <Anchor
                            href={step.link.href}
                            size="sm"
                            fw={500}
                            className="mt-2 inline-flex min-h-6 items-center gap-1"
                          >
                            {step.link.label}
                            <HiOutlineArrowRight size={14} aria-hidden />
                          </Anchor>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </Tabs.Panel>
            ))}
          </Tabs>
        </div>
      </div>

      <aside aria-label="What a connected assistant can do" className="rounded-lg bg-surface-2 p-5 lg:self-start">
        <h3 className="text-sm font-semibold text-content-primary">What it can do</h3>
        <ul className="mt-3 space-y-3">
          {CAPABILITIES.map(({ icon: Icon, verb, text, tone }) => (
            <li key={verb} className="flex gap-2.5 text-sm leading-5 text-content-secondary">
              <Icon size={16} aria-hidden className={`mt-0.5 shrink-0 ${tone}`} />
              <span>
                <span className="font-medium text-content-primary">{verb}</span> {text}
              </span>
            </li>
          ))}
        </ul>

        <h3 className="mt-6 text-sm font-semibold text-content-primary">You stay in control</h3>
        <ul className="mt-3 space-y-3">
          {CONTROLS.map((text) => (
            <li key={text} className="flex gap-2.5 text-sm leading-5 text-content-secondary">
              <HiOutlineCheckCircle size={16} aria-hidden className="mt-0.5 shrink-0 text-green-600 dark:text-green-400" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
