import { Maintenance } from '../types';
import { readList, writeList } from './db';

const KEY = '@fleetmanager:maintenances';

export async function getMaintenances(): Promise<Maintenance[]> {
  return readList<Maintenance>(KEY);
}

export async function getMaintenancesByVehicle(
  vehicleId: string
): Promise<Maintenance[]> {
  return readList<Maintenance>(KEY)
    .filter((m) => m.vehicleId === vehicleId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function saveMaintenance(m: Maintenance): Promise<void> {
  const all = readList<Maintenance>(KEY);
  all.push(m);
  writeList(KEY, all);
}

export async function deleteMaintenance(id: string): Promise<void> {
  writeList(
    KEY,
    readList<Maintenance>(KEY).filter((m) => m.id !== id)
  );
}

export async function deleteMaintenancesByVehicle(
  vehicleId: string
): Promise<void> {
  writeList(
    KEY,
    readList<Maintenance>(KEY).filter((m) => m.vehicleId !== vehicleId)
  );
}
