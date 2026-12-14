const langflowUrl = (import.meta.env.VITE_LANGFLOW_URL?.trim() || 'http://127.0.0.1:7860').replace(/\/+$/, '');
const flowId = import.meta.env.VITE_LANGFLOW_FLOW_ID?.trim();
const apiKey = import.meta.env.VITE_LANGFLOW_API_KEY?.trim();

interface LangflowRunResponse {
  outputs?: {
    outputs?: {
      results?: { message?: { text?: unknown; error?: boolean } };
    }[];
  }[];
}

export async function sendMessageRequest(sessionId: string, text: string): Promise<string> {
  if (!flowId) {
    throw new Error('Укажите VITE_LANGFLOW_FLOW_ID в .env.local.');
  }

  const headers = new Headers({ 'Content-Type': 'application/json' });
  if (apiKey) {
    headers.set('x-api-key', apiKey);
  }

  const response = await fetch(`${langflowUrl}/api/v1/run/${encodeURIComponent(flowId)}?stream=false`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      input_value: text,
      input_type: 'chat',
      output_type: 'chat',
      session_id: sessionId,
    }),
  });

  if (response.status === 404) {
    throw new Error('Flow не найден. Проверьте VITE_LANGFLOW_URL и VITE_LANGFLOW_FLOW_ID.');
  }
  if (!response.ok) {
    throw new Error(`Langflow вернул HTTP ${response.status}.`);
  }

  const data: LangflowRunResponse | null = await response.json();
  if (Array.isArray(data?.outputs)) {
    for (const group of data.outputs) {
      if (!Array.isArray(group?.outputs)) continue;

      for (const output of group.outputs) {
        const message = output?.results?.message;
        if (!message?.error && typeof message?.text === 'string' && message.text.trim()) {
          return message.text;
        }
      }
    }
  }

  throw new Error('В ответе Langflow нет текста. Проверьте компонент Chat Output.');
}
