# AI Chat UI (React + Vite)

Плавающий чат-виджет для ИИ на React + Vite.

## Структура фронтенда

- `src/app` — корневой компонент, провайдеры темы и глобальные стили.
- `src/pages/chat` — экран чата, история, состояние панели и перетаскивание кнопки.
- `src/features/chat-session` — управление диалогами, отправка сообщений и интеграция с assistant-ui.
- `src/entities/chat` — модель чата, API, отображение сообщений и таблиц.
- `src/shared` — общие UI-компоненты.

## Запуск

```bash
npm install
npm run dev
```

## Сборка

```bash
npm run build
npm run preview
```

## API

Контракт API вынесен в отдельный файл:

- `docs/api.md`

Там описаны запросы:

- `GET /chats?page=0&size=...` (список чатов)
- `POST /chats` (создание чата)
- `GET /chats/:chatId` (получение истории чата)
- `POST /chats/:chatId/entries/stream` (стримовая отправка сообщения)

## Переменные окружения

Скопируй `.env.example` в `.env` при необходимости:

```bash
VITE_API_BASE_URL=http://localhost:20010
VITE_CHATS_PAGE_SIZE=20
VITE_USE_MOCK_CHAT=false
```

`VITE_USE_MOCK_CHAT=true` включает мок-ответы без реального backend API.
Если переменная не задана, в dev-режиме (`npm run dev`) мок включен по умолчанию.
Для работы с реальным API установи `VITE_USE_MOCK_CHAT=false`.
