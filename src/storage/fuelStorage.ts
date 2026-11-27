import { Fueling } from '../types';
import { readList, writeList } from './db';

const KEY = '@fleetmanager:fuelings';

export async function getFuelings(): Promise<Fueling[]> {
  return readList<Fueling>(KEY);
}

export async function getFuelingsByVehicle(
  vehicleId: string
): Promise<Fueling[]> {
  return readList<Fueling>(KEY)
    .filter((f) => f.vehicleId === vehicleId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function saveFueling(f: Fueling): Promise<void> {
  const all = readList<Fueling>(KEY);
  all.push(f);
  writeList(KEY, all);
}

export async function deleteFueling(id: string): Promise<void> {
  writeList(
    KEY,
    readList<Fueling>(KEY).filter((f) => f.id !== id)
  );
}

export async function deleteFuelingsByVehicle(
  vehicleId: string
): Promise<void> {
  writeList(
    KEY,
    readList<Fueling>(KEY).filter((f) => f.vehicleId !== vehicleId)
  );
}
