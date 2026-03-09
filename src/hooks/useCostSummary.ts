import { useMemo } from 'react';
import { useShiftStore, useEmployeeStore } from '../store';
import { calculateCosts, type CostSummary } from '../services/CostCalculator';

export function useCostSummary(): CostSummary {
  const shifts = useShiftStore((s) => s.shifts);
  const employees = useEmployeeStore((s) => s.employees);

  return useMemo(() => calculateCosts(shifts, employees), [shifts, employees]);
}
