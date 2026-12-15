# Вызов Langflow

Виджет отправляет `POST <VITE_LANGFLOW_URL>/api/v1/run/<VITE_LANGFLOW_FLOW_ID>?stream=false` напрямую из браузера. Если задан `VITE_LANGFLOW_API_KEY`, виджет передаёт его в заголовке `x-api-key`.

```json
{
  "input_value": "Привет!",
  "input_type": "chat",
  "output_type": "chat",
  "session_id": "2e449aa8-8381-4901-9cbe-305b37b0d577"
}
```

После завершения flow виджет берёт один готовый текст из ответа Langflow, обычно из `outputs[].outputs[].results.message.text`. Если текст содержит JSON-блок со спецификациями `Chart` и `Table`, виджет заменяет этот блок нативными компонентами. Остальной Markdown, включая SQL, сохраняется. Для всех сообщений в открытой странице используется один `session_id`. Переписка хранится в памяти страницы.

[Документация Langflow по запуску flow](https://docs.langflow.org/api-flows-run) · [Документация Langflow по session_id](https://docs.langflow.org/session-id)
