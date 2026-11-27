import { Driver } from '../types';
import { readList, writeList } from './db';
import { getVehicles, saveVehicle } from './vehicleStorage';

const KEY = '@fleetmanager:drivers';

export async function getDrivers(): Promise<Driver[]> {
  return readList<Driver>(KEY);
}

export async function saveDriver(driver: Driver): Promise<void> {
  const list = readList<Driver>(KEY);
  const index = list.findIndex((d) => d.id === driver.id);
  if (index >= 0) {
    list[index] = driver;
  } else {
    list.push(driver);
  }
  writeList(KEY, list);
}

// Exclui o motorista e desvincula dos veículos
export async function deleteDriver(id: string): Promise<void> {
  writeList(
    KEY,
    readList<Driver>(KEY).filter((d) => d.id !== id)
  );
  const vehicles = await getVehicles();
  for (const v of vehicles) {
    if (v.driverId === id) {
      await saveVehicle({ ...v, driverId: undefined });
    }
  }
}
