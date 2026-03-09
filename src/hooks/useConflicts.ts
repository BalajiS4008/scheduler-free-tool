import { useMemo } from 'react';
import { useShiftStore, useEmployeeStore } from '../store';
import { detectConflicts, type ShiftConflict } from '../services/ConflictDetector';

export function useConflicts(): ShiftConflict[] {
  const shifts = useShiftStore((s) => s.shifts);
  const employees = useEmployeeStore((s) => s.employees);

  return useMemo(() => detectConflicts(shifts, employees), [shifts, employees]);
}
