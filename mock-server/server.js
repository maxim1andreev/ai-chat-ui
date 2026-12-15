import cors from 'cors';
import express from 'express';
import crypto from 'crypto';
import multer from 'multer';

const app = express();
const port = process.env.PORT || 20010;
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

function nowIso() {
  return new Date().toISOString();
}

function createEntry(entryType, message) {
  return {
    uid: crypto.randomUUID(),
    createdAt: nowIso(),
    entryType,
    message,
  };
}

function createChat(name) {
  return {
    uid: crypto.randomUUID(),
    name,
    createdAt: nowIso(),
    entries: [],
  };
}

function formatChatName(text) {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return 'Новый чат';
  return normalized.length > 42 ? `${normalized.slice(0, 42)}...` : normalized;
}

const quarterlySales = [
  ['Январь', 120, 240000],
  ['Февраль', 150, 315000],
  ['Март', 180, 396000],
];

function createSpecEntry(title, operations) {
  const patches = operations.map((patch) => JSON.stringify(patch)).join('\n') + '\n';
  return {
    ...createEntry('ASSISTANT', `${title}.`),
    toolCalls: [{
      toolCallId: `call_${crypto.randomUUID().replaceAll('-', '')}`,
      toolName: 'render_spec',
      argsText: JSON.stringify({ title, patches }),
      result: { ok: true, title, version: 1, elementCount: 1, issues: [], feedback: [] },
    }],
  };
}

function generateAssistantEntry(userText) {
  const text = userText.toLowerCase();
  if (text.includes('таблиц') && text.includes('продаж')) {
    const rows = [...quarterlySales, ['Итого', 450, 951000]];
    return createSpecEntry('Продажи за первый квартал', [
      { op: 'add', path: '/root', value: 'sales' },
      {
        op: 'add', path: '/elements/sales', value: {
          type: 'Table',
          props: {
            columns: [
              { label: 'Месяц' },
              { label: 'Заказы', format: { kind: 'number', decimals: 0 } },
              { label: 'Выручка', format: { kind: 'currency', currency: 'RUB', decimals: 0 } },
            ],
            rows: [],
          },
        },
      },
      ...rows.map((row) => ({ op: 'add', path: '/elements/sales/props/rows/-', value: row })),
    ]);
  }
  if (/(график|диаграмм|чарт)/.test(text) && /(выручк|продаж)/.test(text)) {
    return createSpecEntry('Выручка за первый квартал, тыс. ₽', [
      { op: 'add', path: '/root', value: 'revenue' },
      {
        op: 'add', path: '/elements/revenue', value: {
          type: 'Chart',
          props: { variant: 'bar', showAxis: true, data: [] },
        },
      },
      ...quarterlySales.map(([label, , revenue]) => ({
        op: 'add', path: '/elements/revenue/props/data/-', value: { label, value: revenue / 1000 },
      })),
    ]);
  }
  return createEntry('ASSISTANT', generateAssistantReply(text));
}

function generateAssistantReply(text) {
  if (text.includes('markdown') || text.includes('md')) {
    return `### Пример Markdown

Это **жирный** и *курсивный* текст.

- пункт 1
- пункт 2
- пункт 3

\`\`\`ts
type User = { id: string; name: string };
const user: User = { id: '1', name: 'Max' };
\`\`\`

[Ссылка на Vite](https://vite.dev)`;
  }
  if (text.includes('table') || text.includes('таблиц')) {
    return `| Поле | Значение |
| --- | --- |
| model | qwen |
| stream | true |
| format | markdown |`;
  }
  if (text.includes('code') || text.includes('код')) {
    return `\`\`\`js
function sum(a, b) {
  return a + b;
}
console.log(sum(2, 3));
\`\`\``;
  }
  if (text.includes('list') || text.includes('спис')) {
    return `1. Подключить API
2. Отправить сообщение
3. Обработать stream
4. Обновить UI`;
  }
  if (text.includes('погод')) {
    return 'Завтра ожидается облачность, возможен слабый снег, температура около -8°C.';
  }
  if (text.includes('react')) {
    return 'React подходит: начни с декомпозиции на компоненты и явной типизации props/state.';
  }
  if (text.includes('qwen')) {
    return 'Для Qwen лучше держать system prompt на backend и логировать входные messages.';
  }
  return 'Принято. Могу продолжить и расписать это более подробно по шагам.';
}

function sendUiEvent(res, event) {
  res.write(`data: ${JSON.stringify(event)}\n\n`);
}

async function streamSpecReply(res, assistant, call) {
  sendUiEvent(res, { type: 'start', messageId: assistant.uid });
  sendUiEvent(res, { type: 'text-start', id: assistant.uid });
  sendUiEvent(res, { type: 'text-delta', id: assistant.uid, delta: assistant.message });
  sendUiEvent(res, { type: 'text-end', id: assistant.uid });

  const { toolCallId, toolName, argsText, result } = call;
  sendUiEvent(res, { type: 'tool-input-start', toolCallId, toolName });

  const titlePrefix = '{"title":"';
  const deltas = [titlePrefix, ...(argsText.slice(titlePrefix.length).match(/.{1,32}/gu) ?? [])];
  for (const inputTextDelta of deltas) {
    await new Promise((resolve) => setTimeout(resolve, 120));
    sendUiEvent(res, { type: 'tool-input-delta', toolCallId, inputTextDelta });
  }

  sendUiEvent(res, { type: 'tool-input-available', toolCallId, toolName, input: JSON.parse(argsText) });
  sendUiEvent(res, { type: 'tool-output-available', toolCallId, output: result });
}

function generateTranscription(fileName = '') {
  const normalized = fileName.toLowerCase();
  if (normalized.includes('weather')) {
    return 'Какая завтра будет погода в Москве?';
  }
  if (normalized.includes('markdown') || normalized.includes('md')) {
    return 'Покажи markdown пример с кодом и списком.';
  }
  if (normalized.includes('react')) {
    return 'Расскажи кратко про React hooks.';
  }

  return 'The stale smell of old beer lingers.\nIt takes heat to bring out the odor.\nA cold dip restores health and zest.\nA salt pickle tastes fine with ham.\nTacos al pastor are my favorite.\nA zestful food is the hot cross bun.';
}

const chats = [];

// Seed one demo chat
{
  const seedChat = createChat('Test chat');
  seedChat.entries.push(
    createEntry('USER', 'Какая завтра будет погода в Москве?'),
    createEntry(
      'ASSISTANT',
      'Завтра в Москве ожидается туман, температура воздуха будет около -7°C.',
    ),
    createEntry('USER', 'Покажи markdown пример'),
    createEntry(
      'ASSISTANT',
      `### Демо markdown

Вот пример списка:
- один
- два

И небольшой код:
\`\`\`python
print("hello markdown")
\`\`\``,
    ),
  );
  chats.push(seedChat);
}

app.get('/chats', (req, res) => {
  const page = Number(req.query.page ?? 0);
  const size = Number(req.query.size ?? 20);

  const safePage = Number.isFinite(page) && page >= 0 ? page : 0;
  const safeSize = Number.isFinite(size) && size > 0 ? size : 20;
  const start = safePage * safeSize;
  const end = start + safeSize;

  const summaries = chats
    .map((chat) => ({
      uid: chat.uid,
      name: chat.name,
      createdAt: chat.createdAt,
    }))
    .slice(start, end);

  const totalElements = chats.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / safeSize));

  res.json({
    page: safePage,
    size: safeSize,
    totalPages,
    totalElements,
    chats: summaries,
  });
});

app.post('/chats', (req, res) => {
  const name = typeof req.body?.name === 'string' && req.body.name.trim()
    ? req.body.name.trim()
    : 'Test chat';

  const chat = createChat(name);
  chats.unshift(chat);
  res.status(201).json(chat);
});

app.get('/chats/:chatUid', (req, res) => {
  const chat = chats.find((item) => item.uid === req.params.chatUid);
  if (!chat) {
    res.status(404).json({ message: 'Chat not found' });
    return;
  }

  res.json(chat);
});

app.post('/chats/:chatUid/entries', async (req, res) => {
  const chat = chats.find((item) => item.uid === req.params.chatUid);
  if (!chat) {
    res.status(404).json({ message: 'Chat not found' });
    return;
  }

  const userMessage =
    typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!userMessage) {
    res.status(400).json({ message: 'Field "message" is required' });
    return;
  }

  chat.entries.push(createEntry('USER', userMessage));
  if (chat.name === 'Новый чат') {
    chat.name = formatChatName(userMessage);
  }

  // Simulate model latency (blocking-style endpoint)
  await new Promise((resolve) => {
    setTimeout(resolve, 900);
  });

  chat.entries.push(generateAssistantEntry(userMessage));

  res.json(chat);
});

app.post('/chats/:chatUid/entries/stream', async (req, res) => {
  const chat = chats.find((item) => item.uid === req.params.chatUid);
  if (!chat) {
    res.status(404).json({ message: 'Chat not found' });
    return;
  }

  const userMessage =
    typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!userMessage) {
    res.status(400).json({ message: 'Field "message" is required' });
    return;
  }

  chat.entries.push(createEntry('USER', userMessage));
  if (chat.name === 'Новый чат') {
    chat.name = formatChatName(userMessage);
  }
  const assistantEntry = generateAssistantEntry(userMessage);
  const toolCall = assistantEntry.toolCalls?.[0];
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  if (toolCall) res.setHeader('x-vercel-ai-ui-message-stream', 'v1');
  res.flushHeaders();

  await new Promise((resolve) => {
    setTimeout(resolve, 600);
  });

  if (toolCall) {
    await streamSpecReply(res, assistantEntry, toolCall);
    chat.entries.push(assistantEntry);
    sendUiEvent(res, { type: 'data-chat', data: chat, transient: true });
    sendUiEvent(res, { type: 'finish', finishReason: 'stop' });
    res.end('data: [DONE]\n\n');
    return;
  }

  const units = Array.from(assistantEntry.message);
  const chunks = [];
  for (let i = 0; i < units.length; i += 4) {
    chunks.push(units.slice(i, i + 4).join(''));
  }
  for (const chunk of chunks) {
    res.write(`event:chunk\n`);
    res.write(`data:${JSON.stringify({ content: chunk })}\n\n`);
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => setTimeout(resolve, 120));
  }

  chat.entries.push(assistantEntry);
  res.write('event:final\n');
  res.write(`data:${JSON.stringify(chat)}\n\n`);
  res.end();
});

app.post('/inference', upload.single('file'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ message: 'Field "file" is required' });
    return;
  }

  const responseFormat =
    typeof req.body?.response_format === 'string' ? req.body.response_format : '';

  if (responseFormat && responseFormat !== 'json') {
    res.status(400).json({ message: 'Only response_format=json is supported' });
    return;
  }

  await new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });

  res.json({
    text: generateTranscription(req.file.originalname),
  });
});

app.post('/api/v1/run/mock-render-spec', (req, res) => {
  if (req.query.stream !== undefined && req.query.stream !== 'false') {
    return res.status(400).json({ detail: 'Use stream=false for this mock flow.' });
  }

  const prompt = typeof req.body?.input_value === 'string' ? req.body.input_value : '';
  const variant = /\bdonut\b|кольцев/i.test(prompt) ? 'donut' : /\bbar\b|столбчат/i.test(prompt) ? 'bar' : 'line';
  const title = 'Доходы клиентов по месяцам';
  const monthlyRows = [
    ['2025-01', 6420.5],
    ['2025-02', 7015],
    ['2025-03', 8437.2],
    ['2025-04', 7920.8],
    ['2025-05', 9164.45],
    ['2025-06', 9782],
    ['2025-07', 8660.9],
    ['2025-08', 8215.35],
    ['2025-09', 10248.6],
    ['2025-10', 11465],
    ['2025-11', 10840.75],
    ['2025-12', 8531.2],
    ['2026-01', 7350],
    ['2026-02', 8244.7],
    ['2026-03', 9768.25],
    ['2026-04', 10480.6],
    ['2026-05', 11320],
    ['2026-06', 12756.9],
    ['2026-07', 10415.4],
    ['2026-08', 9685.15],
    ['2026-09', 11942.8],
    ['2026-10', 13560.5],
    ['2026-11', 10332],
    ['2026-12', 6905.7],
  ];
  const rows = variant === 'donut' ? monthlyRows.slice(-6) : monthlyRows;
  const dateFilter = variant === 'donut' ? ` WHERE date >= '${rows[0][0]}-01'` : '';
  const specs = {
    title,
    spec: {
      root: 'result',
      elements: {
        result: {
          type: 'Chart',
          props: {
            variant,
            showAxis: variant !== 'donut',
            data: rows.map(([label, value]) => ({ label, value })),
          },
        },
      },
    },
    table: {
      title,
      spec: {
        root: 'result',
        elements: {
          result: {
            type: 'Table',
            props: { columns: [{ label: 'month' }, { label: 'total' }], rows },
          },
        },
      },
    },
  };
  const text = [
    `Строк в результате — ${rows.length}.`,
    '',
    '```sql',
    'SELECT substr(date, 1, 7) AS month, ROUND(SUM(income), 2) AS total',
    `FROM client_income${dateFilter} GROUP BY month ORDER BY month`,
    '```',
    '',
    '```json',
    JSON.stringify(specs, null, 2),
    '```',
  ].join('\n');

  res.json({
    session_id: req.body?.session_id,
    outputs: [{
      inputs: { input_value: req.body?.input_value },
      outputs: [{
        results: { message: { text, sender: 'Machine' } },
        outputs: { message: { message: text, type: 'message' } },
      }],
    }],
  });
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Mock chat server is running at http://localhost:${port}`);
});
