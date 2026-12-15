import { defaultGenerativeUILibrary } from '@assistant-ui/generative-ui/react';
import { toSpecCatalog } from '@assistant-ui/generative-ui/spec';
import { z } from 'zod';
import { renderDonut } from '../ui/renderDonut';

const nativeChart = defaultGenerativeUILibrary.Chart;
const chartProperties = nativeChart.properties as z.ZodObject<{ variant: z.ZodType }>;

export const { catalog, components } = toSpecCatalog({
  Table: defaultGenerativeUILibrary.Table,
  Chart: {
    ...nativeChart,
    description: `${nativeChart.description} Use donut with non-negative values in data to show shares of a total.`,
    properties: chartProperties.extend({
      variant: z.union([chartProperties.shape.variant, z.literal('donut')]),
    }),
    render: (props) => props.variant === 'donut' ? renderDonut(props.data, props.showLegend) : nativeChart.render(props),
  },
});
