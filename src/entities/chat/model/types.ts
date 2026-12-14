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

export interface ChatReply {
  content: string;
  toolCalls?: ChatToolCall[];
}

export interface ChatMessage extends ChatReply {
  id: string;
  role: ChatRole;
  table?: ChatTableData;
}

export interface ChatState {
  id: string;
  title: string;
  messages: ChatMessage[];
  isEntriesLoaded: boolean;
  isSending: boolean;
  error: string;
  updatedAt: number;
}

export interface NormalizedChat {
  id: string;
  title: string;
  messages: ChatMessage[];
  isEntriesLoaded: boolean;
  updatedAt: number;
}
