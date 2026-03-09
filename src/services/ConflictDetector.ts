import type { Shift } from '../models';
import type { Employee } from '../models';

export interface ShiftConflict {
  type: 'overlap' | 'rest-violation' | 'max-hours';
  shiftA: Shift;
  shiftB?: Shift;
  employee: Employee;
  message: string;
}

export function detectConflicts(shifts: Shift[], employees: Employee[]): ShiftConflict[] {
  const conflicts: ShiftConflict[] = [];
  const nonGoogle = shifts.filter((s) => !s.IsGoogleEvent);
  const empMap = new Map(employees.map((e) => [e.id, e]));

  // Group shifts by employee
  const byEmployee = new Map<string, Shift[]>();
  for (const s of nonGoogle) {
    const arr = byEmployee.get(s.EmployeeId) || [];
    arr.push(s);
    byEmployee.set(s.EmployeeId, arr);
  }

  for (const [empId, empShifts] of byEmployee) {
    const emp = empMap.get(empId);
    if (!emp) continue;

    // Sort by start time
    const sorted = [...empShifts].sort(
      (a, b) => new Date(a.StartTime).getTime() - new Date(b.StartTime).getTime()
    );

    for (let i = 0; i < sorted.length; i++) {
      const a = sorted[i];
      const aStart = new Date(a.StartTime).getTime();
      const aEnd = new Date(a.EndTime).getTime();

      for (let j = i + 1; j < sorted.length; j++) {
        const b = sorted[j];
        const bStart = new Date(b.StartTime).getTime();
        const bEnd = new Date(b.EndTime).getTime();

        // Stop checking if b starts after a ends (sorted)
        if (bStart >= aEnd) break;

        // Overlap
        if (aStart < bEnd && bStart < aEnd) {
          conflicts.push({
            type: 'overlap',
            shiftA: a,
            shiftB: b,
            employee: emp,
            message: `${emp.name} has overlapping shifts: "${a.Subject}" and "${b.Subject}"`,
          });
        }
      }

      // Rest violation: check gap to next shift
      if (i < sorted.length - 1) {
        const next = sorted[i + 1];
        const gapHours = (new Date(next.StartTime).getTime() - aEnd) / 3600000;
        if (gapHours >= 0 && gapHours < emp.minHoursBetweenShifts) {
          conflicts.push({
            type: 'rest-violation',
            shiftA: a,
            shiftB: next,
            employee: emp,
            message: `${emp.name} has only ${gapHours.toFixed(1)}h rest between shifts (min: ${emp.minHoursBetweenShifts}h)`,
          });
        }
      }
    }

    // Max hours per week check
    const weekHours = getWeeklyHours(empShifts);
    for (const [weekKey, hours] of weekHours) {
      if (hours > emp.maxHoursPerWeek) {
        conflicts.push({
          type: 'max-hours',
          shiftA: empShifts[0],
          employee: emp,
          message: `${emp.name} scheduled ${hours.toFixed(1)}h in week of ${weekKey} (max: ${emp.maxHoursPerWeek}h)`,
        });
      }
    }
  }

  return conflicts;
}

function getWeeklyHours(shifts: Shift[]): Map<string, number> {
  const weeks = new Map<string, number>();
  for (const s of shifts) {
    const start = new Date(s.StartTime);
    const weekStart = getWeekStart(start);
    const key = weekStart.toISOString().slice(0, 10);
    const hours = (new Date(s.EndTime).getTime() - start.getTime()) / 3600000;
    const net = Math.max(0, hours - (s.BreakMinutes || 0) / 60);
    weeks.set(key, (weeks.get(key) || 0) + net);
  }
  return weeks;
}

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay() + 1);
  d.setHours(0, 0, 0, 0);
  return d;
}
