import { useEffect, useRef } from 'react';
import { useShiftStore, useEmployeeStore, useRoleStore, useLocationStore } from '../store';

/**
 * Auto-saves all store data to localStorage on changes.
 * Zustand persist middleware already handles this, but this hook
 * provides a visual indicator and debounced save confirmation.
 */
export function useAutoSave(onSave?: () => void) {
  const shifts = useShiftStore((s) => s.shifts);
  const employees = useEmployeeStore((s) => s.employees);
  const roles = useRoleStore((s) => s.roles);
  const locations = useLocationStore((s) => s.locations);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    // Debounce the save callback
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onSave?.();
    }, 1000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [shifts, employees, roles, locations, onSave]);
}
