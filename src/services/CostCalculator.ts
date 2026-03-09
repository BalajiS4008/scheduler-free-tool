import type { Shift } from '../models';
import type { Employee } from '../models';

export interface CostSummary {
  totalShifts: number;
  totalHours: number;
  totalCost: number;
  byEmployee: Map<string, { name: string; hours: number; cost: number; shifts: number }>;
  byRole: Map<string, { hours: number; cost: number; shifts: number }>;
}

export function calculateCosts(
  shifts: Shift[],
  employees: Employee[],
): CostSummary {
  const empMap = new Map(employees.map((e) => [e.id, e]));
  const nonGoogle = shifts.filter((s) => !s.IsGoogleEvent);

  const byEmployee = new Map<string, { name: string; hours: number; cost: number; shifts: number }>();
  const byRole = new Map<string, { hours: number; cost: number; shifts: number }>();

  let totalHours = 0;
  let totalCost = 0;

  for (const s of nonGoogle) {
    const ms = new Date(s.EndTime).getTime() - new Date(s.StartTime).getTime();
    const gross = ms / 3600000;
    const net = Math.max(0, gross - (s.BreakMinutes || 0) / 60);
    const emp = empMap.get(s.EmployeeId);
    const cost = net * (emp?.hourlyWage || 0);

    totalHours += net;
    totalCost += cost;

    // By employee
    const empEntry = byEmployee.get(s.EmployeeId) || { name: emp?.name || 'Unknown', hours: 0, cost: 0, shifts: 0 };
    empEntry.hours += net;
    empEntry.cost += cost;
    empEntry.shifts += 1;
    byEmployee.set(s.EmployeeId, empEntry);

    // By role
    if (s.RoleId) {
      const roleEntry = byRole.get(s.RoleId) || { hours: 0, cost: 0, shifts: 0 };
      roleEntry.hours += net;
      roleEntry.cost += cost;
      roleEntry.shifts += 1;
      byRole.set(s.RoleId, roleEntry);
    }
  }

  return {
    totalShifts: nonGoogle.length,
    totalHours,
    totalCost,
    byEmployee,
    byRole,
  };
}

export function calculateShiftCost(
  startTime: Date,
  endTime: Date,
  breakMinutes: number,
  hourlyWage: number,
): number {
  const ms = endTime.getTime() - startTime.getTime();
  const gross = ms / 3600000;
  const net = Math.max(0, gross - breakMinutes / 60);
  return net * hourlyWage;
}
