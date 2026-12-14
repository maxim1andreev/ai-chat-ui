import type { ThreadMessageLike } from '@assistant-ui/react';
import type { ChatMessage } from '../../../entities/chat';

export function convertChatMessage(message: ChatMessage): ThreadMessageLike {
  if (!message.table && !message.toolCalls?.length) return message;
  return {
    id: message.id,
    role: 'assistant',
    content: [
      ...(message.content ? [{ type: 'text' as const, text: message.content }] : []),
      ...(message.toolCalls ?? []).map((toolCall) => ({
        type: 'tool-call' as const,
        ...toolCall,
      })),
      ...(message.table ? [{ type: 'data' as const, name: 'table', data: { ...message.table } }] : []),
    ],
  };
}
