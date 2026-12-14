import { DEFAULT_CHAT_TITLE } from '../model/constants';
import type { ChatReply, ChatToolCall, NormalizedChat } from '../model/types';
import { toChat } from './mapChat';
import type { ApiChatDto, ApiChatsPageDto, ApiSendMessageResponse, SendMessageResult } from './types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:20010';
const CHATS_PAGE_SIZE = Number(import.meta.env.VITE_CHATS_PAGE_SIZE || 20);

function buildApiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

async function fetchJson(url: string, options: RequestInit = {}): Promise<unknown> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

function extractSseEvents(rawBlock: string): { eventType: string; data: string } {
  const lines = rawBlock.split(/\r?\n/);
  let eventType = 'message';
  const dataLines: string[] = [];

  lines.forEach((line) => {
    if (line.startsWith('event:')) {
      eventType = line.slice(6).trim();
    }
    if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trim());
    }
  });

  return {
    eventType,
    data: dataLines.join('\n'),
  };
}

function parseEventData(data: string): Record<string, unknown> | undefined {
  try {
    const value: unknown = JSON.parse(data);
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return value as Record<string, unknown>;
    }
  } catch {
    // Ignore non-JSON SSE markers such as [DONE].
  }
}

function updateToolCall(event: Record<string, unknown>, calls: Map<string, ChatToolCall>): boolean {
  const { type, toolCallId, toolName, inputTextDelta, input, output } = event;
  if (typeof toolCallId !== 'string') return false;

  const current = calls.get(toolCallId);
  if (type === 'tool-input-start' && toolName === 'render_spec' && !current) {
    calls.set(toolCallId, { toolCallId, toolName, argsText: '' });
  } else if (type === 'tool-input-delta' && current && typeof inputTextDelta === 'string') {
    calls.set(toolCallId, { ...current, argsText: current.argsText + inputTextDelta });
  } else if (type === 'tool-input-available' && toolName === 'render_spec' && input && typeof input === 'object') {
    calls.set(toolCallId, { ...current, toolCallId, toolName, argsText: JSON.stringify(input) });
  } else if (type === 'tool-output-available' && current) {
    calls.set(toolCallId, { ...current, result: output });
  } else {
    return false;
  }
  return true;
}

async function listChatsRequest(): Promise<NormalizedChat[]> {
  const data = (await fetchJson(buildApiUrl(`/chats?page=0&size=${CHATS_PAGE_SIZE}`), {
    method: 'GET',
  })) as ApiChatsPageDto;

  const chats = Array.isArray(data?.chats) ? data.chats : [];
  return chats.map(toChat);
}

async function getChatRequest(chatId: string): Promise<NormalizedChat> {
  const data = (await fetchJson(buildApiUrl(`/chats/${encodeURIComponent(chatId)}`), {
    method: 'GET',
  })) as ApiChatDto;

  return toChat(data);
}

async function createChatRequest(): Promise<NormalizedChat> {
  const data = (await fetchJson(buildApiUrl('/chats'), {
    method: 'POST',
    body: JSON.stringify({ name: DEFAULT_CHAT_TITLE }),
  })) as ApiChatDto;

  return toChat(data);
}

async function sendMessageRequest(
  chatId: string,
  content: string,
  onUpdate?: (reply: ChatReply) => void,
): Promise<SendMessageResult> {
  const response = await fetch(buildApiUrl(`/chats/${encodeURIComponent(chatId)}/entries/stream`), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify({ message: content }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  if (!response.body) {
    throw new Error('Пустой stream-ответ от сервера.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let assistantText = '';
  const toolCalls = new Map<string, ChatToolCall>();
  let finalChat: NormalizedChat | undefined;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    for (let boundary = /\r?\n\r?\n/.exec(buffer); boundary; boundary = /\r?\n\r?\n/.exec(buffer)) {
      const { eventType, data } = extractSseEvents(buffer.slice(0, boundary.index));
      buffer = buffer.slice(boundary.index + boundary[0].length);
      const event = parseEventData(data);
      if (!event) continue;

      if (eventType === 'final' || event.type === 'data-chat') {
        const chat = (eventType === 'final' ? event : event.data) as Partial<ApiSendMessageResponse> | undefined;
        if (typeof chat?.uid === 'string' && Array.isArray(chat.entries)) {
          finalChat = toChat(chat as ApiSendMessageResponse);
        }
        continue;
      }

      if (event.type === 'error') {
        throw new Error(typeof event.errorText === 'string' ? event.errorText : 'Ошибка потока ответа.');
      }

      const chunk = event.type === 'text-delta' ? event.delta : eventType === 'chunk' ? event.content : '';
      if (typeof chunk === 'string' && chunk) {
        assistantText += chunk;
      } else if (!updateToolCall(event, toolCalls)) {
        continue;
      }
      onUpdate?.({ content: assistantText, toolCalls: [...toolCalls.values()] });
    }
  }

  if (!assistantText && toolCalls.size === 0) {
    const finalAssistant = finalChat && [...finalChat.messages]
      .reverse()
      .find((entry) => entry.role === 'assistant');

    if (!finalAssistant?.content && !finalAssistant?.table && !finalAssistant?.toolCalls?.length) {
      throw new Error('В ответе нет сообщения ассистента.');
    }
    assistantText = finalAssistant.content;
  }

  return {
    reply: { content: assistantText, toolCalls: [...toolCalls.values()] },
    finalChat,
  };
}

export {
  createChatRequest,
  getChatRequest,
  listChatsRequest,
  sendMessageRequest,
};
