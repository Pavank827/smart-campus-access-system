import type { AnalyticsSeries } from '../../types/domain';

interface PieChartProps {
  data: AnalyticsSeries[];
}

const colors = ['#0ea5e9', '#10b981', '#8b5cf6', '#f97316', '#ef4444'];

export function PieChart({ data }: PieChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let offset = 25;
  return (
    <div className="pie-wrap">
      <svg viewBox="0 0 42 42" className="pie">
        <circle cx="21" cy="21" r="15.9" fill="transparent" stroke="#1f2937" strokeWidth="8" />
        {data.map((item, index) => {
          const percent = total === 0 ? 0 : (item.value / total) * 100;
          const strokeDasharray = `${percent} ${100 - percent}`;
          const circle = <circle key={item.label} cx="21" cy="21" r="15.9" fill="transparent" stroke={colors[index % colors.length]} strokeWidth="8" strokeDasharray={strokeDasharray} strokeDashoffset={offset} />;
          offset -= percent;
          return circle;
        })}
      </svg>
      <div className="legend">
        {data.map((item, index) => (
          <span key={item.label}><i style={{ background: colors[index % colors.length] }} />{item.label}: {item.value}</span>
        ))}
      </div>
    </div>
  );
}
