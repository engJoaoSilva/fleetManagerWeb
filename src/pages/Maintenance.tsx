import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Maintenance as MaintenanceType, Vehicle } from '../types';
import {
  getMaintenancesByVehicle,
  saveMaintenance,
  deleteMaintenance,
} from '../storage/maintenanceStorage';
import { getVehicles } from '../storage/vehicleStorage';
import {
  formatMoney,
  formatKm,
  formatDate,
  parseNumber,
} from '../utils/format';
import { uid } from '../utils/id';

type Order = 'desc' | 'asc';

export default function Maintenance() {
  const { id } = useParams();
  const vehicleId = id ?? '';

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [items, setItems] = useState<MaintenanceType[]>([]);
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');
  const [order, setOrder] = useState<Order>('desc');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [list, vehicles] = await Promise.all([
      getMaintenancesByVehicle(vehicleId),
      getVehicles(),
    ]);
    setItems(list);
    setVehicle(vehicles.find((v) => v.id === vehicleId) ?? null);
  }, [vehicleId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setError('');
    const costNum = parseNumber(cost);

    if (!description.trim()) {
      setError('Informe a descrição da manutenção.');
      return;
    }
    if (cost.trim() === '' || isNaN(costNum) || costNum < 0) {
      setError('Informe um valor válido.');
      return;
    }

    // Guarda a km atual do veículo (usada nos alertas)
    await saveMaintenance({
      id: uid(),
      vehicleId,
      description: description.trim(),
      cost: costNum,
      date: new Date().toISOString(),
      mileage: vehicle?.mileage,
    });
    setDescription('');
    setCost('');
    load();
  }

  async function handleDelete(m: MaintenanceType) {
    if (!window.confirm('Deseja excluir este registro?')) return;
    await deleteMaintenance(m.id);
    load();
  }

  const total = items.reduce((sum, m) => sum + m.cost, 0);
  const sorted = [...items].sort((a, b) =>
    order === 'desc'
      ? b.date.localeCompare(a.date)
      : a.date.localeCompare(b.date)
  );

  return (
    <>
      <Link className="back" to="/vehicles">
        ← Voltar para veículos
      </Link>
      <div className="page-head">
        <h1>
          Manutenções {vehicle && <span className="muted">· {vehicle.plate}</span>}
        </h1>
      </div>

      <form className="card" onSubmit={handleAdd}>
        <div className="form-row">
          <div>
            <label htmlFor="desc">Descrição</label>
            <input
              id="desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Troca de óleo"
            />
          </div>
          <div>
            <label htmlFor="cost">Valor (R$)</label>
            <input
              id="cost"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              inputMode="decimal"
              placeholder="0,00"
            />
          </div>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="form-actions">
          <button className="btn btn-warning" type="submit">
            Registrar manutenção
          </button>
        </div>
      </form>

      <div className="page-head">
        <h2 style={{ margin: 0 }}>Total gasto: {formatMoney(total)}</h2>
        <button
          className="chip active"
          onClick={() => setOrder(order === 'desc' ? 'asc' : 'desc')}
        >
          {order === 'desc' ? '↓ Mais recentes' : '↑ Mais antigas'}
        </button>
      </div>

      {sorted.length === 0 ? (
        <p className="empty">Nenhuma manutenção registrada.</p>
      ) : (
        <ul className="list">
          {sorted.map((m) => (
            <li className="card row-item" key={m.id}>
              <div>
                <div className="title">{m.description}</div>
                <div className="muted small">
                  {formatDate(m.date)}
                  {m.mileage !== undefined ? ` · ${formatKm(m.mileage)}` : ''}
                </div>
              </div>
              <div className="actions" style={{ margin: 0, alignItems: 'center' }}>
                <span className="cost">{formatMoney(m.cost)}</span>
                <button
                  className="btn btn-sm btn-outline danger"
                  onClick={() => handleDelete(m)}
                >
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
