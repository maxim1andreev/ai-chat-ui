type DonutPoint = { label?: string; value: number };

const numberFormat = new Intl.NumberFormat('ru-RU');
const percentFormat = new Intl.NumberFormat('ru-RU', { style: 'percent', maximumFractionDigits: 1 });

export function renderDonut(data: DonutPoint[] = [], showLegend = true) {
  const max = data.reduce((largest, { value }) => Math.max(largest, value), 0);
  if (!max || data.some(({ value }) => !Number.isFinite(value) || value < 0)) {
    return <p>Для кольцевой диаграммы нужны неотрицательные значения с ненулевой суммой.</p>;
  }

  const total = data.reduce((sum, { value }) => sum + value / max, 0);
  let end = 0;
  const segments = data.map(({ label, value }, index) => {
    const share = (value / max) / total;
    const start = end;
    end += share;
    return {
      label: label || `Категория ${index + 1}`,
      value: numberFormat.format(value),
      percent: percentFormat.format(share),
      color: `hsl(${index * 137.508 % 360} 65% 43%)`,
      start,
      end,
    };
  });
  const stops = segments.map(({ color, start, end }) => `${color} ${start}turn ${end}turn`);

  return (
    <figure className="chat-widget-donut" data-aui="chart" data-variant="donut">
      <div
        className="chat-widget-donut-ring"
        style={{ backgroundImage: `conic-gradient(${stops.join(', ')})` }}
        aria-hidden={showLegend || undefined}
        role={showLegend ? undefined : 'img'}
        aria-label={showLegend ? undefined : segments.map(({ label, value, percent }) => `${label} ${value} (${percent})`).join(', ')}
      />
      {showLegend && (
        <ul className="chat-widget-donut-legend">
          {segments.map(({ label, value, percent, color }, index) => (
            <li key={index}>
              <span className="chat-widget-donut-swatch" style={{ backgroundColor: color }} aria-hidden="true" />
              <span>{label}</span>
              <span>{value} ({percent})</span>
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}
