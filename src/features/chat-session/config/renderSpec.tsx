import { T } from '@admiral-ds/react-ui';
import { AuiConfig, Tools, type Toolkit } from '@assistant-ui/react';
import { createSpecToolkit } from 'generative-frame/spec/assistant-ui';
import type { ComponentProps } from 'react';
import { catalog, components } from '../../../entities/chat';

const SpecTable = components.Table;

const specToolkit = createSpecToolkit(catalog, {
  components: {
    ...components,
    Table: (props) => (
      <T as="div" font="Subtitle/Subtitle 3" className="chat-widget-spec-table">
        <SpecTable {...props} />
      </T>
    ),
  },
  locale: 'ru-RU',
});
// Generative Frame types its toolkit entries generically across platforms.
const entries = specToolkit.entries({ execution: 'backend', display: 'standalone' }) as Toolkit;
const RenderSpec = entries.render_spec.render!;

function TitledRenderSpec(props: ComponentProps<typeof RenderSpec>) {
  const result = props.result as { title?: unknown } | undefined;
  const title: unknown = result?.title ?? props.args.title;
  if (typeof title !== 'string' || !title.trim()) return <RenderSpec {...props} />;

  return (
    <div className="chat-widget-render-spec">
      <h3 className="chat-widget-render-spec-title">{title}</h3>
      <RenderSpec {...props} />
    </div>
  );
}

const toolkit: Toolkit = { render_spec: { ...entries.render_spec, render: TitledRenderSpec } };

export const renderSpecConfig = AuiConfig({ tools: Tools({ toolkit }) });
