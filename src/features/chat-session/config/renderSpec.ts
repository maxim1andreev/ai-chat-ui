import { defaultGenerativeUILibrary } from '@assistant-ui/generative-ui/react';
import { toSpecCatalog } from '@assistant-ui/generative-ui/spec';
import { AuiConfig, Tools, type Toolkit } from '@assistant-ui/react';
import { createSpecToolkit } from 'generative-frame/spec/assistant-ui';

const { catalog, components } = toSpecCatalog({
  Table: defaultGenerativeUILibrary.Table,
  Chart: defaultGenerativeUILibrary.Chart,
});
const specToolkit = createSpecToolkit(catalog, { components, locale: 'ru-RU' });
// Generative Frame types its toolkit entries generically across platforms.
const toolkit = specToolkit.entries({ execution: 'backend', display: 'standalone' }) as Toolkit;

export const renderSpecConfig = AuiConfig({ tools: Tools({ toolkit }) });
