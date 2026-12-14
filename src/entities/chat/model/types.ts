export type ChatRole = 'user' | 'assistant';

export interface ChatTableData {
  caption: string;
  columns: string[];
  rows: string[][];
  footer?: string[];
}

export interface ChatToolCall {
  toolCallId: string;
  toolName: 'render_spec';
  argsText: string;
  result?: unknown;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  toolCalls?: ChatToolCall[];
  table?: ChatTableData;
}
