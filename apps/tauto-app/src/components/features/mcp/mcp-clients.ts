/**
 * Per-client MCP setup steps for the account page's AI assistants section.
 * Menu names inside third-party apps are kept generic where they vary by version.
 */

import { ROUTES } from '@/config/constants';

/** Full reload so the API Tokens section mounts open (see AccountPageClient). */
export const TOKENS_HREF = `${ROUTES.ACCOUNT}?section=tokens#section-tokens`;

export type McpClientId = 'claude-code' | 'cursor' | 'vscode' | 'claude-desktop' | 'token';

export interface McpStep {
  title: string;
  body: string;
  /** Copyable snippet: `label` names where it goes (terminal, file path). */
  code?: { label: string; value: string };
  /** Call to action under the step, e.g. a jump to API Tokens. */
  link?: { label: string; href: string };
}

export interface McpClient {
  id: McpClientId;
  label: string;
  steps: (url: string) => McpStep[];
}

const SIGN_IN: McpStep = {
  title: 'Approve access in Tauto',
  body: 'Your browser opens Tauto. Pick a namespace and what the assistant can do there — you can adjust it later from your account.',
};

const MANAGE: McpStep = {
  title: 'Manage the connection',
  body: 'It shows up in API Tokens with an MCP badge. Use Edit access there to change what the assistant can do, or revoke it to disconnect.',
  link: { label: 'Go to API Tokens', href: TOKENS_HREF },
};

const json = (value: unknown) => JSON.stringify(value, null, 2);

export const MCP_CLIENTS: McpClient[] = [
  {
    id: 'claude-code',
    label: 'Claude Code',
    steps: (url) => [
      {
        title: 'Add the server',
        body: 'Run this once in your terminal.',
        code: { label: 'Terminal', value: `claude mcp add --transport http tauto ${url}` },
      },
      { title: 'Sign in', body: 'In Claude Code, run /mcp, select tauto and choose Authenticate.' },
      SIGN_IN,
      MANAGE,
    ],
  },
  {
    id: 'cursor',
    label: 'Cursor',
    steps: (url) => [
      {
        title: 'Add the server',
        body: 'Add this entry to your Cursor MCP config.',
        code: { label: '~/.cursor/mcp.json', value: json({ mcpServers: { tauto: { url } } }) },
      },
      { title: 'Sign in', body: "Open Cursor's MCP settings and connect tauto." },
      SIGN_IN,
      MANAGE,
    ],
  },
  {
    id: 'vscode',
    label: 'VS Code / Copilot',
    steps: (url) => [
      {
        title: 'Add the server',
        body: 'Add this to your workspace or user MCP config. GitHub Copilot Chat uses it in agent mode.',
        code: { label: '.vscode/mcp.json', value: json({ servers: { tauto: { type: 'http', url } } }) },
      },
      {
        title: 'Sign in',
        body: 'Start tauto from the MCP servers list and allow the sign-in, then pick its tools in Copilot agent mode.',
      },
      SIGN_IN,
      MANAGE,
    ],
  },
  {
    id: 'claude-desktop',
    label: 'Claude Desktop',
    steps: (url) => [
      {
        title: 'Add a custom connector',
        body: "In Claude's connector settings, add a custom connector with this URL.",
        code: { label: 'Connector URL', value: url },
      },
      { title: 'Sign in', body: 'Connect tauto when Claude asks you to.' },
      SIGN_IN,
      MANAGE,
    ],
  },
  {
    id: 'token',
    label: 'API token',
    steps: (url) => [
      {
        title: 'Create an API token',
        body: 'For CI and headless agents. Give it plays and runs permissions in API Tokens below.',
      },
      {
        title: 'Add the server with the token',
        body: 'No browser sign-in. Revoke the token to disconnect.',
        code: {
          label: 'Terminal',
          value: `claude mcp add --transport http tauto ${url} \\\n  --header "Authorization: Bearer <API token>"`,
        },
      },
      {
        title: 'Manage the token',
        body: 'Change its permissions or revoke it anytime in API Tokens.',
        link: { label: 'Go to API Tokens', href: TOKENS_HREF },
      },
    ],
  },
];
