import type { ChatMessage } from '../model/types';
import { mapLangflowReply } from './mapLangflowReply';

const langflowUrl = (import.meta.env.VITE_LANGFLOW_URL?.trim() || 'http://127.0.0.1:7860').replace(/\/+$/, '');
const flowId = import.meta.env.VITE_LANGFLOW_FLOW_ID?.trim();
const apiKey = import.meta.env.VITE_LANGFLOW_API_KEY?.trim();

interface LangflowMessage {
  text?: unknown;
  message?: unknown;
  sender?: string;
  error?: boolean | string;
}

interface LangflowRunResponse {
  message?: string | LangflowMessage;
  outputs?: {
    outputs?: {
      results?: { message?: string | LangflowMessage };
      outputs?: { message?: string | LangflowMessage };
    }[];
  }[];
}

function messageText(message: string | LangflowMessage | undefined): string | undefined {
  if (typeof message === 'string') return message.trim() ? message : undefined;
  if (message?.error || message?.sender === 'User') return;
  const text = message?.text;
  if (typeof text === 'string' && text.trim()) return text;
  if (typeof message?.message === 'string' && message.message.trim()) return message.message;
}

function runText(run: LangflowRunResponse | null | undefined): string | undefined {
  if (Array.isArray(run?.outputs)) {
    for (const group of run.outputs) {
      if (!Array.isArray(group?.outputs)) continue;

      for (const output of group.outputs) {
        const text = messageText(output?.results?.message) ?? messageText(output?.outputs?.message);
        if (text) return text;
      }
    }
  }
  return messageText(run?.message);
}

export async function sendMessageRequest(sessionId: string, text: string): Promise<ChatMessage> {
  if (!flowId) {
    throw new Error('Укажите VITE_LANGFLOW_FLOW_ID в .env.local.');
  }

  const headers = new Headers({ 'Content-Type': 'application/json' });
  if (apiKey) {
    headers.set('x-api-key', apiKey);
  }

  const response = await fetch(`${langflowUrl}/api/v1/run/${encodeURIComponent(flowId)}?stream=false`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      input_value: text,
      input_type: 'chat',
      output_type: 'chat',
      session_id: sessionId,
    }),
  });

  if (response.status === 404) {
    throw new Error('Flow не найден. Проверьте VITE_LANGFLOW_URL и VITE_LANGFLOW_FLOW_ID.');
  }
  if (!response.ok) {
    throw new Error(`Langflow вернул HTTP ${response.status}.`);
  }

  const reply = runText(await response.json());
  if (reply) return mapLangflowReply(reply);

  throw new Error('В ответе Langflow нет текста. Проверьте компонент Chat Output.');
}
