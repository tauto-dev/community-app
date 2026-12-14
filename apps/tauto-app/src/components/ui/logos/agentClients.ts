export type AgentClient = 'claude' | 'cursor' | 'mcp';

export const AGENT_LABELS: Record<AgentClient, string> = {
  claude: 'Claude',
  cursor: 'Cursor',
  mcp: 'Model Context Protocol',
};
