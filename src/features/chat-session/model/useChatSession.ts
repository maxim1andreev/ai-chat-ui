import { useExternalStoreRuntime, type AppendMessage } from '@assistant-ui/react';
import { useEffect, useMemo, useState } from 'react';
import {
  createChatRequest,
  createMessage,
  DEFAULT_CHAT_TITLE,
  formatChatTitle,
  getChatRequest,
  listChatsRequest,
  promoteUpdatedChat,
  sendMessageRequest,
  sortChats,
  toChatState,
  type ChatMessage,
  type ChatState,
  type SendMessageResult,
} from '../../../entities/chat';
import { convertChatMessage } from './convertChatMessage';
import { createLocalChat, sendMockMessage, USE_MOCK_CHAT } from './mockChat';

const EMPTY_MESSAGES: readonly ChatMessage[] = [];

export function useChatSession(onShowChat: () => void) {
  const [chats, setChats] = useState<ChatState[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isCreatingChat, setIsCreatingChat] = useState(false);
  const [initError, setInitError] = useState('');

  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? chats[0];
  const isSending = Boolean(activeChat?.isSending);
  const error = activeChat?.error ?? '';
  const threads = useMemo(
    () => chats.map(({ id, title }) => ({ id, title, status: 'regular' as const })),
    [chats],
  );
  const runtime = useExternalStoreRuntime<ChatMessage>({
    messages: activeChat?.messages ?? EMPTY_MESSAGES,
    convertMessage: convertChatMessage,
    isRunning: isSending,
    isSendDisabled: !activeChat,
    onNew: handleSendMessage,
    adapters: { threadList: { threadId: activeChat?.id, threads } },
  });

  useEffect(() => {
    if (activeChatId || chats.length === 0) return;
    setActiveChatId(chats[0].id);
  }, [activeChatId, chats]);

  useEffect(() => {
    if (!activeChatId || USE_MOCK_CHAT) return;
    const chatId = activeChatId;
    const chat = chats.find((item) => item.id === chatId);
    if (!chat || chat.isEntriesLoaded || chat.isSending) return;

    let cancelled = false;

    async function loadChatDetails() {
      try {
        const fullChat = toChatState(await getChatRequest(chatId));
        if (cancelled) return;
        setChats((prev) => promoteUpdatedChat(prev, chatId, (current) => ({
          ...current,
          messages: fullChat.messages,
          isEntriesLoaded: true,
          updatedAt: fullChat.updatedAt || current.updatedAt,
        })));
      } catch {
        // Keep visible in list even if loading details failed.
      }
    }

    void loadChatDetails();

    return () => {
      cancelled = true;
    };
  }, [activeChatId, chats]);

  useEffect(() => {
    let cancelled = false;

    async function initChats() {
      try {
        const loadedChats = USE_MOCK_CHAT
          ? [createLocalChat()]
          : (await listChatsRequest()).map(toChatState);

        if (cancelled) return;
        setInitError('');

        if (loadedChats.length > 0) {
          setChats(sortChats(loadedChats));
          return;
        }

        const initialChat = toChatState(await createChatRequest());

        if (!cancelled) {
          setChats(sortChats([initialChat]));
        }
      } catch (initChatsError) {
        if (!cancelled) {
          const message =
            initChatsError instanceof Error ? initChatsError.message : 'Не удалось загрузить чаты';
          setInitError(`Ошибка инициализации: ${message}`);
          setChats([]);
        }
      }
    }

    void initChats();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCreateChat() {
    if (isCreatingChat) return;
    setIsCreatingChat(true);

    try {
      const newChat = USE_MOCK_CHAT ? createLocalChat() : toChatState(await createChatRequest());
      setChats((prev) => sortChats([newChat, ...prev]));
      setActiveChatId(newChat.id);
      setInitError('');
      onShowChat();
    } catch (createChatError) {
      const message =
        createChatError instanceof Error ? createChatError.message : 'Не удалось создать чат';
      setInitError(`Ошибка создания чата: ${message}`);
    } finally {
      setIsCreatingChat(false);
    }
  }

  async function handleSendMessage(message: AppendMessage) {
    const text = message.content
      .flatMap((part) => (part.type === 'text' ? [part.text] : []))
      .join('')
      .trim();
    if (!activeChat || !text || isSending) return;
    onShowChat();

    const userMessage = createMessage('user', text);
    const chatId = activeChat.id;
    const streamingMessageId = crypto.randomUUID();

    setChats((prev) =>
      promoteUpdatedChat(prev, chatId, (chat) => ({
        ...chat,
        messages: [...chat.messages, userMessage],
        isEntriesLoaded: true,
        title: chat.title === DEFAULT_CHAT_TITLE ? formatChatTitle(text) : chat.title,
        isSending: true,
        error: '',
        updatedAt: Date.now(),
      })),
    );

    try {
      let result: SendMessageResult;

      if (USE_MOCK_CHAT) {
        result = await sendMockMessage(text);
      } else {
        result = await sendMessageRequest(chatId, text, (reply) => {
          setChats((prev) =>
            promoteUpdatedChat(prev, chatId, (chat) => {
              const existingIndex = chat.messages.findIndex(
                (message) => message.id === streamingMessageId,
              );
              const assistant: ChatMessage = { id: streamingMessageId, role: 'assistant', ...reply };

              const nextChatMessages =
                existingIndex >= 0
                  ? chat.messages.map((message, index) =>
                      index === existingIndex ? assistant : message,
                    )
                  : [...chat.messages, assistant];

              return {
                ...chat,
                messages: nextChatMessages,
                updatedAt: Date.now(),
              };
            }),
          );
        });
      }

      const finalMessages = result.finalChat?.messages;

      setChats((prev) =>
        promoteUpdatedChat(prev, chatId, (chat) => ({
          ...chat,
          title: result.finalChat?.title || chat.title,
          messages: finalMessages?.length
            ? finalMessages
            : [
                ...chat.messages.filter(({ id }) => id !== streamingMessageId),
                { id: streamingMessageId, role: 'assistant', ...result.reply },
              ],
          isEntriesLoaded: true,
          isSending: false,
          updatedAt: Date.now(),
        })),
      );
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : 'Неизвестная ошибка';
      setChats((prev) =>
        promoteUpdatedChat(prev, chatId, (chat) => ({
          ...chat,
          isSending: false,
          error: `Ошибка запроса: ${message}`,
          updatedAt: Date.now(),
        })),
      );
    }
  }

  function handleSelectChat(chatId: string) {
    setActiveChatId(chatId);
    runtime.thread.composer.setText('');
    onShowChat();
  }

  return {
    activeChat,
    activeChatId,
    chats,
    error,
    handleCreateChat,
    handleSelectChat,
    initError,
    isCreatingChat,
    isSending,
    runtime,
  };
}
