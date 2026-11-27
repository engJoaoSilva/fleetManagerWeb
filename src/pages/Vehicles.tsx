import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Vehicle, VehicleStatus, Driver, Maintenance } from '../types';
import { getVehicles, deleteVehicle } from '../storage/vehicleStorage';
import { getDrivers } from '../storage/driverStorage';
import { getMaintenances } from '../storage/maintenanceStorage';
import { STATUS_LABEL, STATUS_COLOR } from '../utils/status';
import { formatKm } from '../utils/format';
import { getMaintenanceAlerts } from '../utils/alerts';

type Filter = VehicleStatus | 'all';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'available', label: 'Disponíveis' },
  { value: 'in_use', label: 'Em uso' },
  { value: 'maintenance', label: 'Manutenção' },
];

// Ignora maiúsculas, hífen e espaços ("abc-1234" = "ABC1234")
const normalize = (text: string) =>
  text.toUpperCase().replace(/[^A-Z0-9]/g, '');

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [maintenances, setMaintenances] = useState<Maintenance[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const load = useCallback(async () => {
    const [v, d, m] = await Promise.all([
      getVehicles(),
      getDrivers(),
      getMaintenances(),
    ]);
    setVehicles(v);
    setDrivers(d);
    setMaintenances(m);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // id do veículo -> km desde a última manutenção (só quem tem alerta)
  const alertMap = useMemo(() => {
    const map: Record<string, number> = {};
    getMaintenanceAlerts(vehicles, maintenances).forEach((a) => {
      map[a.vehicle.id] = a.kmSince;
    });
    return map;
  }, [vehicles, maintenances]);

  const driverName = (id?: string) => drivers.find((d) => d.id === id)?.name;

  const filtered = vehicles.filter((v) => {
    const matchesStatus = filter === 'all' || v.status === filter;
    const matchesSearch = normalize(v.plate).includes(normalize(search));
    return matchesStatus && matchesSearch;
  });

  async function handleDelete(v: Vehicle) {
    const ok = window.confirm(
      `Deseja excluir o veículo ${v.plate}? As manutenções e os abastecimentos dele também serão apagados.`
    );
    if (!ok) return;
    await deleteVehicle(v.id);
    load();
  }

  const hasFilters = search.trim() !== '' || filter !== 'all';

  return (
    <>
      <div className="page-head">
        <h1>Veículos</h1>
        <Link className="btn" to="/vehicles/new">
          + Novo veículo
        </Link>
      </div>

      <div className="card">
        <input
          placeholder="Buscar por placa"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="chips" style={{ marginTop: 12, marginBottom: 0 }}>
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={`chip ${filter === f.value ? 'active' : ''}`}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="empty">
          {hasFilters
            ? 'Nenhum veículo encontrado.'
            : 'Nenhum veículo cadastrado.'}
        </p>
      ) : (
        <ul className="list">
          {filtered.map((v) => {
            const driver = driverName(v.driverId);
            const kmSince = alertMap[v.id];
            return (
              <li className="card" key={v.id}>
                <div className="vehicle-top">
                  <div>
                    <div className="plate">{v.plate}</div>
                    <div className="model">
                      {v.brand} {v.model} ({v.year})
                    </div>
                    <div className="muted small">{formatKm(v.mileage)}</div>
                    {driver && (
                      <div className="driver">
                        👤{' '}
                        {v.status === 'in_use'
                          ? `Em uso por ${driver}`
                          : `Motorista: ${driver}`}
                      </div>
                    )}
                  </div>
                  <span
                    className="badge"
                    style={{ background: STATUS_COLOR[v.status] }}
                  >
                    {STATUS_LABEL[v.status]}
                  </span>
                </div>

                {kmSince !== undefined && (
                  <div className="alert-text">
                    ⚠️ Revisão pendente: {formatKm(kmSince)} desde a última
                    manutenção
                  </div>
                )}

                <div className="actions">
                  <Link
                    className="btn btn-sm btn-outline warning"
                    to={`/vehicles/${v.id}/maintenance`}
                  >
                    🔧 Manutenção
                  </Link>
                  <Link
                    className="btn btn-sm btn-outline"
                    to={`/vehicles/${v.id}/fuel`}
                  >
                    ⛽ Abastecer
                  </Link>
                  <Link
                    className="btn btn-sm btn-outline"
                    to={`/vehicles/${v.id}/edit`}
                  >
                    ✏️ Editar
                  </Link>
                  <button
                    className="btn btn-sm btn-outline danger"
                    onClick={() => handleDelete(v)}
                  >
                    🗑️ Excluir
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
