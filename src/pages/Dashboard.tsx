import { useEffect, useState } from 'react';
import { Vehicle, Driver, Maintenance, Fueling } from '../types';
import { getVehicles } from '../storage/vehicleStorage';
import { getDrivers } from '../storage/driverStorage';
import { getMaintenances } from '../storage/maintenanceStorage';
import { getFuelings } from '../storage/fuelStorage';
import BarChart from '../components/BarChart';
import { formatMoney, formatKm } from '../utils/format';
import {
  getMaintenanceAlerts,
  MAINTENANCE_KM_LIMIT,
} from '../utils/alerts';
import {
  buildExpenses,
  expensesByMonth,
  expensesByVehicle,
} from '../utils/expenses';
import {
  buildReportText,
  buildReportHtml,
  printReport,
} from '../utils/report';

type ChartMode = 'month' | 'vehicle';

function Stat({
  color,
  value,
  label,
}: {
  color: string;
  value: string;
  label: string;
}) {
  return (
    <div className="stat" style={{ background: color }}>
      <div className="num">{value}</div>
      <div className="lbl">{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [maintenances, setMaintenances] = useState<Maintenance[]>([]);
  const [fuelings, setFuelings] = useState<Fueling[]>([]);
  const [mode, setMode] = useState<ChartMode>('month');
  const [message, setMessage] = useState('');

  // Carrega tudo ao abrir a página
  useEffect(() => {
    Promise.all([
      getVehicles(),
      getDrivers(),
      getMaintenances(),
      getFuelings(),
    ]).then(([v, d, m, f]) => {
      setVehicles(v);
      setDrivers(d);
      setMaintenances(m);
      setFuelings(f);
    });
  }, []);

  const count = (status: Vehicle['status']) =>
    vehicles.filter((v) => v.status === status).length;

  const maintTotal = maintenances.reduce((s, m) => s + m.cost, 0);
  const fuelTotal = fuelings.reduce((s, f) => s + f.totalCost, 0);
  const alerts = getMaintenanceAlerts(vehicles, maintenances);

  const expenses = buildExpenses(maintenances, fuelings);
  const chartData =
    mode === 'month'
      ? expensesByMonth(expenses, 6)
      : expensesByVehicle(expenses, vehicles, 6);

  const reportData = { vehicles, drivers, maintenances, fuelings };

  async function copyText() {
    try {
      await navigator.clipboard.writeText(buildReportText(reportData));
      setMessage('Relatório copiado para a área de transferência.');
    } catch {
      setMessage('Não foi possível copiar o relatório.');
    }
  }

  function exportPdf() {
    const ok = printReport(buildReportHtml(reportData));
    setMessage(
      ok
        ? 'Na janela de impressão, escolha "Salvar como PDF".'
        : 'O navegador bloqueou a nova aba. Libere pop-ups para este site.'
    );
  }

  return (
    <>
      <div className="page-head">
        <h1>Dashboard</h1>
      </div>

      <div className="stats">
        <Stat color="#37474f" value={String(vehicles.length)} label="Total de veículos" />
        <Stat color="#2e7d32" value={String(count('available'))} label="Disponíveis" />
        <Stat color="#1565c0" value={String(count('in_use'))} label="Em uso" />
        <Stat color="#ef6c00" value={String(count('maintenance'))} label="Em manutenção" />
      </div>

      <div className="stats">
        <Stat color="#c62828" value={formatMoney(maintTotal)} label="Gasto com manutenção" />
        <Stat color="#6a1b9a" value={formatMoney(fuelTotal)} label="Gasto com combustível" />
      </div>

      <section className="card">
        <h2>⚠️ Alertas de manutenção</h2>
        {alerts.length === 0 ? (
          <p className="muted">
            Nenhum veículo acima de {formatKm(MAINTENANCE_KM_LIMIT)} sem
            manutenção. ✅
          </p>
        ) : (
          alerts.map((a) => (
            <div className="alert-row" key={a.vehicle.id}>
              <b>{a.vehicle.plate}</b>
              <span className="muted">
                {a.vehicle.brand} {a.vehicle.model}: {formatKm(a.kmSince)} desde
                a última manutenção
              </span>
            </div>
          ))
        )}
      </section>

      <section className="card">
        <h2>📊 Gastos totais</h2>
        <div className="chips">
          <button
            className={`chip ${mode === 'month' ? 'active' : ''}`}
            onClick={() => setMode('month')}
          >
            Por mês
          </button>
          <button
            className={`chip ${mode === 'vehicle' ? 'active' : ''}`}
            onClick={() => setMode('vehicle')}
          >
            Por veículo
          </button>
        </div>
        <BarChart data={chartData} />
        <p className="muted small">Soma de manutenções e abastecimentos.</p>
      </section>

      <section className="card">
        <h2>📄 Relatório da frota</h2>
        <div className="actions">
          <button className="btn" onClick={copyText}>
            Copiar texto
          </button>
          <button className="btn btn-success" onClick={exportPdf}>
            Exportar PDF
          </button>
        </div>
        {message && <div className="info">{message}</div>}
      </section>
    </>
  );
}
