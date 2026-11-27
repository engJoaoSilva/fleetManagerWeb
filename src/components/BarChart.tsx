import { formatMoney } from '../utils/format';
import { ChartItem } from '../utils/expenses';

// Gráfico de barras horizontal feito só com <div>, sem biblioteca externa
export default function BarChart({ data }: { data: ChartItem[] }) {
  const max = Math.max(0, ...data.map((d) => d.value));

  if (data.length === 0 || max === 0) {
    return <p className="muted center">Sem dados para exibir.</p>;
  }

  return (
    <div className="bars">
      {data.map((d) => (
        <div className="bar-row" key={d.label}>
          <span className="bar-label">{d.label}</span>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
          <span className="bar-value">{formatMoney(d.value)}</span>
        </div>
      ))}
    </div>
  );
}
