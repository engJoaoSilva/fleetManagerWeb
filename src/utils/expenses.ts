import { Vehicle, Maintenance, Fueling } from '../types';

export interface Expense {
  vehicleId: string;
  date: string;
  value: number;
}

export interface ChartItem {
  label: string;
  value: number;
}

// Junta manutenções e abastecimentos numa lista única de gastos
export function buildExpenses(
  maintenances: Maintenance[],
  fuelings: Fueling[]
): Expense[] {
  return [
    ...maintenances.map((m) => ({
      vehicleId: m.vehicleId,
      date: m.date,
      value: m.cost,
    })),
    ...fuelings.map((f) => ({
      vehicleId: f.vehicleId,
      date: f.date,
      value: f.totalCost,
    })),
  ];
}

const monthKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;

// Soma dos gastos nos últimos N meses
export function expensesByMonth(expenses: Expense[], months = 6): ChartItem[] {
  const now = new Date();
  const out: ChartItem[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(d);
    out.push({
      label: `${String(d.getMonth() + 1).padStart(2, '0')}/${String(
        d.getFullYear()
      ).slice(2)}`,
      value: expenses
        .filter((e) => monthKey(new Date(e.date)) === key)
        .reduce((sum, e) => sum + e.value, 0),
    });
  }
  return out;
}

// Soma dos gastos por veículo (maiores primeiro)
export function expensesByVehicle(
  expenses: Expense[],
  vehicles: Vehicle[],
  limit = 6
): ChartItem[] {
  return vehicles
    .map((v) => ({
      label: v.plate,
      value: expenses
        .filter((e) => e.vehicleId === v.id)
        .reduce((sum, e) => sum + e.value, 0),
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}
