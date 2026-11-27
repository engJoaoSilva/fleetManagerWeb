import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Fueling, Vehicle } from '../types';
import {
  getFuelingsByVehicle,
  saveFueling,
  deleteFueling,
} from '../storage/fuelStorage';
import { getVehicles, saveVehicle } from '../storage/vehicleStorage';
import { averageConsumption, formatConsumption } from '../utils/fuel';
import {
  formatMoney,
  formatKm,
  formatDate,
  parseNumber,
} from '../utils/format';
import { uid } from '../utils/id';

export default function Fuel() {
  const { id } = useParams();
  const vehicleId = id ?? '';

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [items, setItems] = useState<Fueling[]>([]);
  const [liters, setLiters] = useState('');
  const [cost, setCost] = useState('');
  const [km, setKm] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [list, vehicles] = await Promise.all([
      getFuelingsByVehicle(vehicleId),
      getVehicles(),
    ]);
    setItems(list);
    const v = vehicles.find((x) => x.id === vehicleId) ?? null;
    setVehicle(v);
    // Preenche a km com a atual do veículo (só se o campo estiver vazio)
    setKm((prev) => (prev === '' && v ? String(v.mileage) : prev));
  }, [vehicleId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setError('');

    const litersNum = parseNumber(liters);
    const costNum = parseNumber(cost);
    const kmNum = parseNumber(km);

    if (!litersNum || litersNum <= 0) {
      setError('Informe os litros abastecidos.');
      return;
    }
    if (!costNum || costNum <= 0) {
      setError('Informe o valor total pago.');
      return;
    }
    if (isNaN(kmNum) || kmNum <= 0) {
      setError('Informe a quilometragem atual.');
      return;
    }
    if (vehicle && kmNum < vehicle.mileage) {
      setError(
        `A quilometragem não pode ser menor que a atual do veículo (${formatKm(
          vehicle.mileage
        )}).`
      );
      return;
    }

    await saveFueling({
      id: uid(),
      vehicleId,
      liters: litersNum,
      totalCost: costNum,
      mileage: kmNum,
      date: new Date().toISOString(),
    });

    // Atualiza a quilometragem do veículo
    if (vehicle) await saveVehicle({ ...vehicle, mileage: kmNum });

    setLiters('');
    setCost('');
    setKm(String(kmNum));
    load();
  }

  async function handleDelete(f: Fueling) {
    if (!window.confirm('Deseja excluir este abastecimento?')) return;
    await deleteFueling(f.id);
    load();
  }

  const total = items.reduce((s, f) => s + f.totalCost, 0);
  const avg = averageConsumption(items);

  return (
    <>
      <Link className="back" to="/vehicles">
        ← Voltar para veículos
      </Link>
      <div className="page-head">
        <h1>
          Abastecimentos {vehicle && <span className="muted">· {vehicle.plate}</span>}
        </h1>
      </div>

      <form className="card" onSubmit={handleAdd}>
        <div className="form-row">
          <div>
            <label htmlFor="liters">Litros</label>
            <input
              id="liters"
              value={liters}
              onChange={(e) => setLiters(e.target.value)}
              inputMode="decimal"
              placeholder="40"
            />
          </div>
          <div>
            <label htmlFor="cost">Valor pago (R$)</label>
            <input
              id="cost"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              inputMode="decimal"
              placeholder="240,00"
            />
          </div>
          <div>
            <label htmlFor="km">Quilometragem atual</label>
            <input
              id="km"
              value={km}
              onChange={(e) => setKm(e.target.value)}
              inputMode="numeric"
              placeholder="10000"
            />
          </div>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="form-actions">
          <button className="btn" type="submit">
            Registrar abastecimento
          </button>
        </div>
      </form>

      <div className="summary">
        <div className="card">
          <div className="value">{formatConsumption(avg)}</div>
          <div className="muted small">Consumo médio</div>
        </div>
        <div className="card">
          <div className="value">{formatMoney(total)}</div>
          <div className="muted small">Total gasto</div>
        </div>
      </div>
      {avg === null && (
        <p className="muted small">
          O consumo médio aparece a partir de 2 abastecimentos com km
          diferentes.
        </p>
      )}

      {items.length === 0 ? (
        <p className="empty">Nenhum abastecimento registrado.</p>
      ) : (
        <ul className="list">
          {items.map((f) => (
            <li className="card row-item" key={f.id}>
              <div>
                <div className="title">
                  {f.liters.toFixed(1).replace('.', ',')} L ·{' '}
                  {formatMoney(f.totalCost / f.liters)}/L
                </div>
                <div className="muted small">
                  {formatDate(f.date)} · {formatKm(f.mileage)}
                </div>
              </div>
              <div className="actions" style={{ margin: 0, alignItems: 'center' }}>
                <span className="cost">{formatMoney(f.totalCost)}</span>
                <button
                  className="btn btn-sm btn-outline danger"
                  onClick={() => handleDelete(f)}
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
