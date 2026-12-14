# Mock Chat Server

Node.js + Express mock backend for the original chat API. The Langflow demo uses the setup in the [project README](../README.md).

## Run

```bash
cd mock-server
npm install
npm start
```

Server starts on `http://localhost:20010`.

## Endpoints

- `GET /chats?page=0&size=3`
- `POST /chats`
- `GET /chats/:chatUid`
- `POST /chats/:chatUid/entries`
- `POST /chats/:chatUid/entries/stream`
- `POST /inference`

`POST /chats/:chatUid/entries` simulates a blocking model call with a short delay and returns the full chat with appended `USER` + `ASSISTANT` entries.
`POST /chats/:chatUid/entries/stream` streams `event:chunk` and closes with `event:final`.
`POST /inference` accepts `multipart/form-data` with fields:

- `file`
- `response_format=json`

and returns:

```json
{
  "text": "The stale smell of old beer lingers..."
}
```

## Demo prompts

These prompts stream `render_spec` tool input in the AI SDK UI Message Stream format.

- `Покажи таблицу продаж за первый квартал` shows orders and revenue by month.
- `Покажи график выручки за первый квартал` shows a bar chart of monthly revenue in thousands of rubles.

Send one of these messages to validate Markdown rendering:

- `markdown`
- `table`
- `code`
- `list`
