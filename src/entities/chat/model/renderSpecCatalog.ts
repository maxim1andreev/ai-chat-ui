import { defaultGenerativeUILibrary } from '@assistant-ui/generative-ui/react';
import { toSpecCatalog } from '@assistant-ui/generative-ui/spec';

export const { catalog, components } = toSpecCatalog({
  Table: defaultGenerativeUILibrary.Table,
  Chart: defaultGenerativeUILibrary.Chart,
});
