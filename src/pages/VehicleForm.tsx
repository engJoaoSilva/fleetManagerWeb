import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Vehicle, VehicleStatus, Driver } from '../types';
import { getVehicles, saveVehicle } from '../storage/vehicleStorage';
import { getDrivers } from '../storage/driverStorage';
import { STATUS_LABEL } from '../utils/status';
import { uid } from '../utils/id';

export default function VehicleForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [plate, setPlate] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [mileage, setMileage] = useState('');
  const [status, setStatus] = useState<VehicleStatus>('available');
  const [driverId, setDriverId] = useState('');
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getDrivers().then(setDrivers);
  }, []);

  // Modo edição: preenche os campos com o veículo salvo
  useEffect(() => {
    if (!id) return;
    getVehicles().then((list) => {
      const v = list.find((item) => item.id === id);
      if (!v) return;
      setPlate(v.plate);
      setBrand(v.brand);
      setModel(v.model);
      setYear(String(v.year));
      setMileage(String(v.mileage));
      setStatus(v.status);
      setDriverId(v.driverId ?? '');
    });
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!plate.trim() || !brand.trim() || !model.trim()) {
      setError('Preencha placa, marca e modelo.');
      return;
    }
    const yearNum = Number(year);
    const kmNum = Number(mileage);
    if (!yearNum || yearNum < 1900 || yearNum > new Date().getFullYear() + 1) {
      setError('Informe um ano válido.');
      return;
    }
    if (mileage.trim() === '' || isNaN(kmNum) || kmNum < 0) {
      setError('Informe uma quilometragem válida.');
      return;
    }

    const vehicle: Vehicle = {
      id: id ?? uid(),
      plate: plate.trim().toUpperCase(),
      brand: brand.trim(),
      model: model.trim(),
      year: yearNum,
      mileage: kmNum,
      status,
      driverId: driverId || undefined,
    };

    await saveVehicle(vehicle);
    navigate('/vehicles');
  }

  return (
    <>
      <Link className="back" to="/vehicles">
        ← Voltar para veículos
      </Link>
      <div className="page-head">
        <h1>{isEdit ? 'Editar veículo' : 'Novo veículo'}</h1>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <label htmlFor="plate">Placa</label>
        <input
          id="plate"
          value={plate}
          onChange={(e) => setPlate(e.target.value.toUpperCase())}
          maxLength={8}
          placeholder="ABC1D23"
        />

        <div className="form-row">
          <div>
            <label htmlFor="brand">Marca</label>
            <input
              id="brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Ex: Fiat"
            />
          </div>
          <div>
            <label htmlFor="model">Modelo</label>
            <input
              id="model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Ex: Strada"
            />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label htmlFor="year">Ano</label>
            <input
              id="year"
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="2022"
            />
          </div>
          <div>
            <label htmlFor="mileage">Quilometragem</label>
            <input
              id="mileage"
              type="number"
              min="0"
              value={mileage}
              onChange={(e) => setMileage(e.target.value)}
              placeholder="0"
            />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label htmlFor="status">Status</label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as VehicleStatus)}
            >
              {(Object.keys(STATUS_LABEL) as VehicleStatus[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="driver">Motorista</label>
            <select
              id="driver"
              value={driverId}
              onChange={(e) => setDriverId(e.target.value)}
            >
              <option value="">Nenhum</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            {drivers.length === 0 && (
              <p className="muted small">
                Nenhum motorista cadastrado. Cadastre na página Motoristas.
              </p>
            )}
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        <div className="form-actions">
          <button className="btn btn-success" type="submit">
            Salvar
          </button>
          <Link className="btn btn-outline" to="/vehicles">
            Cancelar
          </Link>
        </div>
      </form>
    </>
  );
}
