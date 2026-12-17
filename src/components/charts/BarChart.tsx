import type { AnalyticsSeries } from '../../types/domain';

interface BarChartProps {
  data: AnalyticsSeries[];
  color?: string;
}

export function BarChart({ data, color = '#0ea5e9' }: BarChartProps) {
  const max = Math.max(1, ...data.map((item) => item.value));
  return (
    <div className="bar-chart">
      {data.map((item) => (
        <div className="bar-item" key={item.label}>
          <div className="bar-track">
            <span style={{ height: `${Math.max(4, (item.value / max) * 100)}%`, background: color }} title={`${item.label}: ${item.value}`} />
          </div>
          <small>{item.label}</small>
        </div>
      ))}
    </div>
  );
}
