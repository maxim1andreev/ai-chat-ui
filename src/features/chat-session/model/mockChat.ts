import { DEFAULT_CHAT_TITLE, toChatState, type ChatState, type SendMessageResult } from '../../../entities/chat';

const MOCK_DELAY_MS = 700;
const MOCK_FALLBACKS = [
  'Принято. Могу расписать это по шагам.',
  'Хороший вопрос. Нужен короткий или подробный ответ?',
  'Ок, давай сделаем. Сначала определим входные данные.',
  'Могу подготовить пример кода под твой стек.',
];

function parseEnvBoolean(value: unknown, fallback = false): boolean {
  if (value === undefined) return fallback;
  const normalized = String(value).trim().toLowerCase();
  return ['true', '1', 'yes', 'on'].includes(normalized);
}

const USE_MOCK_CHAT = parseEnvBoolean(import.meta.env.VITE_USE_MOCK_CHAT, import.meta.env.DEV);

function createLocalChat(): ChatState {
  return toChatState({
    id: crypto.randomUUID(),
    title: DEFAULT_CHAT_TITLE,
    messages: [
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Привет! Включен мок-режим. Напиши сообщение для теста общения.',
      },
    ],
    isEntriesLoaded: true,
    updatedAt: Date.now(),
  });
}

function getMockReply(text: string): string {
  const normalized = text.toLowerCase();
  if (normalized.includes('привет') || normalized.includes('hello')) {
    return 'Привет! Я в мок-режиме. Можем протестировать сценарий диалога.';
  }
  if (normalized.includes('react')) {
    return 'Для React могу предложить структуру компонентов, state и обработчики событий.';
  }
  if (normalized.includes('vite')) {
    return 'Для Vite обычно достаточно `npm run dev` для локальной проверки и `npm run build` для сборки.';
  }
  if (normalized.includes('ошиб') || normalized.includes('error')) {
    return 'Давай разберем ошибку: пришли текст и шаги, на которых она воспроизводится.';
  }
  return MOCK_FALLBACKS[Math.floor(Math.random() * MOCK_FALLBACKS.length)];
}

async function sendMockMessage(text: string): Promise<SendMessageResult> {
  await new Promise((resolve) => {
    setTimeout(resolve, MOCK_DELAY_MS);
  });
  return { reply: { content: getMockReply(text) } };
}

export { createLocalChat, sendMockMessage, USE_MOCK_CHAT };
