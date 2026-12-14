import { DEFAULT_CHAT_TITLE } from '../model/constants';
import type { ChatMessage, ChatTableData, ChatToolCall, NormalizedChat } from '../model/types';
import type { ApiChatDto, ApiChatEntryDto } from './types';

function isChatTable(value: unknown): value is ChatTableData {
  if (!value || typeof value !== 'object') return false;
  const { caption, columns, rows, footer } = value as Partial<ChatTableData>;
  if (
    typeof caption !== 'string' ||
    !Array.isArray(columns) ||
    columns.length === 0 ||
    !columns.every((column) => typeof column === 'string')
  ) return false;

  const isRow = (row: unknown) =>
    Array.isArray(row) && columns.length === row.length && row.every((cell) => typeof cell === 'string');

  return Array.isArray(rows) && rows.every(isRow) && (footer === undefined || isRow(footer));
}

function entryToMessage(entry: ApiChatEntryDto): ChatMessage {
  return {
    id: entry.uid,
    role: entry.entryType === 'USER' ? 'user' : 'assistant',
    content: entry.message,
    table: entry.entryType === 'ASSISTANT' && isChatTable(entry.table) ? entry.table : undefined,
    toolCalls: entry.entryType === 'ASSISTANT' && Array.isArray(entry.toolCalls)
      ? entry.toolCalls.filter(isRenderSpecCall)
      : undefined,
  };
}

function isRenderSpecCall(value: unknown): value is ChatToolCall {
  if (!value || typeof value !== 'object') return false;
  const { toolCallId, toolName, argsText } = value as Partial<ChatToolCall>;
  return toolName === 'render_spec' && typeof toolCallId === 'string' && typeof argsText === 'string';
}

export function toChat(chat: ApiChatDto): NormalizedChat {
  const entries = Array.isArray(chat.entries) ? chat.entries : [];
  return {
    id: chat.uid,
    title: chat.name || DEFAULT_CHAT_TITLE,
    messages: entries.map(entryToMessage),
    isEntriesLoaded: Array.isArray(chat.entries),
    updatedAt: chat.createdAt ? new Date(chat.createdAt).getTime() : Date.now(),
  };
}
