# Chat API Contract (Exact DTO)

База API:

- `VITE_API_BASE_URL` (по умолчанию `http://localhost:20010`)

## 1. GET `/chats?page=0&size=3`

Ответ:

```json
{
  "page": 0,
  "size": 3,
  "totalPages": 1,
  "totalElements": 1,
  "chats": [
    {
      "uid": "fc90e8e5-fc40-46f8-80a4-197217b39d99",
      "name": "Test chat",
      "createdAt": "2026-02-17T06:32:29.859587Z"
    }
  ]
}
```

## 2. POST `/chats`

Тело:

```json
{
  "name": "Test chat"
}
```

Ответ:

```json
{
  "uid": "1af54961-0f22-447e-84c4-b18e16371d7a",
  "name": "Test chat",
  "createdAt": "2026-02-17T12:36:35.718603300Z",
  "entries": []
}
```

## 3. GET `/chats/{chatUid}`

Ответ:

```json
{
  "uid": "f618e003-ff5f-4a7f-a902-d44b7b4affb6",
  "name": "Test chat",
  "createdAt": "2026-02-17T12:31:09.491691Z",
  "entries": [
    {
      "uid": "f0018dab-0d8b-4e93-9c1c-2e4241dcdcb1",
      "createdAt": "2026-02-17T12:31:17.464966Z",
      "entryType": "USER",
      "message": "Какая завтра будет погода в Москве?"
    },
    {
      "uid": "672aa4cd-b0f9-4007-a897-062b1c9469a6",
      "createdAt": "2026-02-17T12:32:32.188931Z",
      "entryType": "ASSISTANT",
      "message": "Завтра в Москве ожидается туман..."
    }
  ]
}
```

## 4. POST `/chats/{chatUid}/entries/stream`

Тело:

```json
{
  "message": "Какая завтра будет погода в Москве?"
}
```

Ответ: `text/event-stream`.

Пример событий:

```text
event:chunk
data:{"content":"Пр"}

event:chunk
data:{"content":"ивет"}

event:final
data:{"uid":"...","name":"Test chat","createdAt":"...","entries":[...]}
```

Поведение фронта:

- `entryType: "USER"` -> `role: "user"`
- `entryType: "ASSISTANT"` -> `role: "assistant"`
- `chunk` отображаются в UI постепенно
- после `final` фронт синхронизирует историю полным DTO чата

### Поток `render_spec`

Демо-промпты `Покажи таблицу продаж за первый квартал` и `Покажи график выручки за первый квартал` возвращают AI SDK UI Message Stream с заголовком `x-vercel-ai-ui-message-stream: v1`.

```text
data: {"type":"tool-input-start","toolCallId":"call_demo","toolName":"render_spec"}

data: {"type":"tool-input-delta","toolCallId":"call_demo","inputTextDelta":"{\"title\":\""}
```

Дальнейшие `tool-input-delta` передают JSON-аргументы `render_spec`. Поле `patches` содержит по одной JSON Patch операции на строку. Виджет применяет операции по мере поступления.

```jsonl
{"op":"add","path":"/root","value":"sales"}
{"op":"add","path":"/elements/sales","value":{"type":"Table","props":{"columns":[{"label":"Месяц"},{"label":"Заказы"}],"rows":[]}}}
{"op":"add","path":"/elements/sales/props/rows/-","value":["Январь",120]}
```

Для графика патчи создают элемент `Chart` с `variant: "bar"` и добавляют точки с `label` и `value` в `props.data`. Значения в демо указаны в тысячах рублей.

`tool-input-available` передаёт полные аргументы, `tool-output-available` — результат инструмента. Событие `data-chat` содержит актуальный DTO чата. Запись `ASSISTANT` хранит `toolCalls` с полями `toolCallId`, `toolName`, `argsText` и `result`.

Форматы описаны в документации [AI SDK UI Message Stream](https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol), [render_spec](https://www.assistant-ui.com/generative-frame/docs/tools#render_spec) и [Table](https://www.assistant-ui.com/docs/tools/generative-ui-vocabulary#tables-and-facts).
