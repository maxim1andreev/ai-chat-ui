# AI Chat UI

Плавающий чат-виджет на React и Vite для демо Langflow.

## Запуск

В Langflow откройте нужный flow с компонентами Chat Input и Chat Output. Скопируйте его ID из URL или из раздела **Share → API access → v1**.

```bash
npm install
cp .env.example .env.local
```

Укажите `VITE_LANGFLOW_URL` и `VITE_LANGFLOW_FLOW_ID` в `.env.local`. Если сервер требует ключ, заполните `VITE_LANGFLOW_API_KEY` ключом локального демо. Он попадёт в клиентскую сборку и будет виден в браузере.

Браузер обращается напрямую к Langflow. Если на сервере ограничен CORS, добавьте адрес фронтенда в `LANGFLOW_CORS_ORIGINS` на стороне Langflow. Для локального запуска это обычно `http://localhost:5173`, для preview — `http://localhost:4173`. [Настройки Langflow](https://docs.langflow.org/api-keys-and-authentication#langflow_cors_)

Запустите демо.

```bash
npm run dev
```

## Сборка для локального показа

```bash
npm run build
npm run preview
```

## Диалог

При загрузке страницы виджет создаёт один `session_id` и передаёт его в каждом сообщении. Сворачивание и повторное открытие виджета сохраняют диалог. Новая вкладка или перезагрузка страницы начинают новый диалог.

Чтобы flow учитывал предыдущие сообщения, настройте в нём память по `session_id`. Для чтения встроенной памяти Langflow используйте компонент Message History.

[Контракт API](docs/api.md)
