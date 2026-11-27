import { Vehicle } from '../types';
import { readList, writeList } from './db';
import { deleteMaintenancesByVehicle } from './maintenanceStorage';
import { deleteFuelingsByVehicle } from './fuelStorage';

const KEY = '@fleetmanager:vehicles';

export async function getVehicles(): Promise<Vehicle[]> {
  return readList<Vehicle>(KEY);
}

// Cria ou atualiza (procura pelo id)
export async function saveVehicle(vehicle: Vehicle): Promise<void> {
  const list = readList<Vehicle>(KEY);
  const index = list.findIndex((v) => v.id === vehicle.id);
  if (index >= 0) {
    list[index] = vehicle;
  } else {
    list.push(vehicle);
  }
  writeList(KEY, list);
}

// Exclui o veículo e, em cascata, suas manutenções e abastecimentos
export async function deleteVehicle(id: string): Promise<void> {
  writeList(
    KEY,
    readList<Vehicle>(KEY).filter((v) => v.id !== id)
  );
  await deleteMaintenancesByVehicle(id);
  await deleteFuelingsByVehicle(id);
}
