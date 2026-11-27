import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Driver, Vehicle } from '../types';
import {
  getDrivers,
  saveDriver,
  deleteDriver,
} from '../storage/driverStorage';
import { getVehicles } from '../storage/vehicleStorage';
import { uid } from '../utils/id';

export default function Drivers() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [name, setName] = useState('');
  const [license, setLicense] = useState('');
  const [phone, setPhone] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [d, v] = await Promise.all([getDrivers(), getVehicles()]);
    setDrivers(d);
    setVehicles(v);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function resetForm() {
    setName('');
    setLicense('');
    setPhone('');
    setEditingId(null);
    setError('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Informe o nome do motorista.');
      return;
    }
    await saveDriver({
      id: editingId ?? uid(),
      name: name.trim(),
      license: license.trim(),
      phone: phone.trim(),
    });
    resetForm();
    load();
  }

  function startEdit(d: Driver) {
    setEditingId(d.id);
    setName(d.name);
    setLicense(d.license);
    setPhone(d.phone);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDelete(d: Driver) {
    if (!window.confirm(`Deseja excluir ${d.name}?`)) return;
    await deleteDriver(d.id);
    if (editingId === d.id) resetForm();
    load();
  }

  return (
    <>
      <div className="page-head">
        <h1>Motoristas</h1>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <h2>{editingId ? 'Editar motorista' : 'Novo motorista'}</h2>
        <label htmlFor="name">Nome</label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nome completo"
        />
        <div className="form-row">
          <div>
            <label htmlFor="license">CNH</label>
            <input
              id="license"
              value={license}
              onChange={(e) => setLicense(e.target.value)}
              inputMode="numeric"
              maxLength={11}
              placeholder="11 dígitos"
            />
          </div>
          <div>
            <label htmlFor="phone">Telefone</label>
            <input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="tel"
              placeholder="(47) 99999-9999"
            />
          </div>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="form-actions">
          <button className="btn btn-success" type="submit">
            {editingId ? 'Salvar alterações' : 'Cadastrar motorista'}
          </button>
          {editingId && (
            <button
              className="btn btn-outline danger"
              type="button"
              onClick={resetForm}
            >
              Cancelar edição
            </button>
          )}
        </div>
      </form>

      {drivers.length === 0 ? (
        <p className="empty">Nenhum motorista cadastrado.</p>
      ) : (
        <ul className="list">
          {drivers.map((d) => {
            const linked = vehicles.filter((v) => v.driverId === d.id);
            return (
              <li className="card" key={d.id}>
                <div className="plate" style={{ fontSize: '1rem' }}>
                  {d.name}
                </div>
                {d.license !== '' && (
                  <div className="muted small">CNH: {d.license}</div>
                )}
                {d.phone !== '' && (
                  <div className="muted small">Tel: {d.phone}</div>
                )}
                <div className="driver">
                  {linked.length > 0
                    ? `🚗 ${linked.map((v) => v.plate).join(', ')}`
                    : 'Sem veículo vinculado'}
                </div>
                <div className="actions">
                  <button
                    className="btn btn-sm btn-outline"
                    onClick={() => startEdit(d)}
                  >
                    ✏️ Editar
                  </button>
                  <button
                    className="btn btn-sm btn-outline danger"
                    onClick={() => handleDelete(d)}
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
