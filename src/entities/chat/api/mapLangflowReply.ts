import { validateSpec, type Spec } from 'generative-frame/spec';
import { z } from 'zod';
import { createMessage } from '../model/chat';
import { catalog } from '../model/renderSpecCatalog';
import type { ChatMessage } from '../model/types';

const specInput = z.object({
  title: z.string().trim().min(1),
  spec: z.looseObject({
    root: z.string().min(1),
    elements: z.record(z.string(), z.looseObject({ type: z.enum(['Chart', 'Table']) })),
    state: z.record(z.string(), z.unknown()).optional(),
  }),
});
const renderBlock = specInput.extend({ table: specInput.optional() });

function parseRenderBlock(json: string) {
  try {
    const parsed = renderBlock.parse(JSON.parse(json));
    const inputs = parsed.table ? [parsed, parsed.table] : [parsed];
    if (parsed.table && parsed.table.spec.elements[parsed.table.spec.root]?.type !== 'Table') {
      return;
    }

    const specs = inputs.map(({ title, spec }) => ({ title, spec: { state: {}, ...spec } as Spec }));
    if (specs.every(({ spec }) => validateSpec(spec, catalog).ok)) return specs;
  } catch {
    // Keep the original Markdown if the block cannot be rendered.
  }
}

export function mapLangflowReply(content: string): ChatMessage {
  const message = createMessage('assistant', content);
  const toolCalls: NonNullable<ChatMessage['toolCalls']> = [];
  const rendered = new Set<string>();
  const usedTitles = new Set<string>();
  let textStart = 0;
  let markdown = '';
  let opening: RegExpExecArray | undefined;

  // Match whole fence lines so a JSON-looking line inside SQL or another code block stays literal.
  for (const fence of content.matchAll(/^ {0,3}(`{3,}(?!`)(?=[^`\r\n]*$)|~{3,}(?!~))([^\r\n]*)/gm)) {
    if (!opening) {
      opening = fence;
      continue;
    }
    if (fence[1][0] !== opening[1][0] || fence[1].length < opening[1].length || fence[2].trim()) {
      continue;
    }

    const start = opening.index;
    const isJson = opening[2].trim().toLowerCase() === 'json';
    const jsonStart = start + opening[0].length;
    opening = undefined;
    if (!isJson) continue;

    const specs = parseRenderBlock(content.slice(jsonStart, fence.index));
    if (!specs) continue;

    markdown += content.slice(textStart, start);
    textStart = fence.index + fence[0].length;

    for (const { title, spec } of specs) {
      const signature = JSON.stringify({ title, spec });
      if (rendered.has(signature)) continue;
      rendered.add(signature);

      const component = spec.elements[spec.root].type === 'Table' ? 'таблица' : 'график';
      const label = `${title} · ${component}`;
      let uniqueTitle = label;
      for (let suffix = 2; usedTitles.has(uniqueTitle); suffix++) {
        uniqueTitle = `${label} (${suffix})`;
      }
      usedTitles.add(uniqueTitle);

      toolCalls.push({
        toolCallId: `${message.id}-${toolCalls.length + 1}`,
        toolName: 'render_spec',
        argsText: JSON.stringify({ title: uniqueTitle, spec }),
        result: { ok: true, title },
      });
    }
  }

  if (!toolCalls.length) return message;
  return { ...message, content: markdown + content.slice(textStart), toolCalls };
}
