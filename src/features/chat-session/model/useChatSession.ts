import { useExternalStoreRuntime, type AppendMessage } from '@assistant-ui/react';
import { useRef, useState } from 'react';
import { createMessage, sendMessageRequest, type ChatMessage } from '../../../entities/chat';
import { convertChatMessage } from './convertChatMessage';

export function useChatSession() {
  const [sessionId] = useState(() => crypto.randomUUID());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const pendingRequest = useRef(false);

  const runtime = useExternalStoreRuntime<ChatMessage>({
    messages,
    convertMessage: convertChatMessage,
    isRunning: isSending,
    onNew: handleSendMessage,
  });

  async function handleSendMessage(message: AppendMessage) {
    const text = message.content
      .flatMap((part) => (part.type === 'text' ? [part.text] : []))
      .join('')
      .trim();
    if (!text || pendingRequest.current) return;

    const userMessage = createMessage('user', text);
    pendingRequest.current = true;
    setMessages((current) => [...current, userMessage]);
    setIsSending(true);
    setError('');

    try {
      const reply = await sendMessageRequest(sessionId, text);
      const assistantMessage = createMessage('assistant', reply);
      setMessages((current) => [...current, assistantMessage]);
    } catch (requestError) {
      const detail = requestError instanceof Error ? requestError.message : 'Неизвестная ошибка';
      setError(`Ошибка запроса: ${detail}`);
    } finally {
      pendingRequest.current = false;
      setIsSending(false);
    }
  }

  return { error, isSending, runtime };
}
