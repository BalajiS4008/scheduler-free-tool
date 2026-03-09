import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Shift } from '../models';

interface ShiftStore {
  shifts: Shift[];
  addShift: (shift: Omit<Shift, 'Id'>) => void;
  updateShift: (id: string, updates: Partial<Shift>) => void;
  deleteShift: (id: string) => void;
  getShiftsByEmployee: (employeeId: string) => Shift[];
  getShiftsByDate: (date: Date) => Shift[];
}

export const useShiftStore = create<ShiftStore>()(
  persist(
    (set, get) => ({
      shifts: [],
      addShift: (shift) =>
        set((state) => ({
          shifts: [...state.shifts, { ...shift, Id: crypto.randomUUID() }],
        })),
      updateShift: (id, updates) =>
        set((state) => ({
          shifts: state.shifts.map((s) => (s.Id === id ? { ...s, ...updates } : s)),
        })),
      deleteShift: (id) =>
        set((state) => ({
          shifts: state.shifts.filter((s) => s.Id !== id),
        })),
      getShiftsByEmployee: (employeeId) =>
        get().shifts.filter((s) => s.EmployeeId === employeeId),
      getShiftsByDate: (date) =>
        get().shifts.filter((s) => {
          const shiftDate = new Date(s.StartTime);
          return (
            shiftDate.getFullYear() === date.getFullYear() &&
            shiftDate.getMonth() === date.getMonth() &&
            shiftDate.getDate() === date.getDate()
          );
        }),
    }),
    {
      name: 'scheduler-shifts',
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name);
          if (!str) return null;
          const parsed = JSON.parse(str);
          // Rehydrate Date objects
          if (parsed?.state?.shifts) {
            parsed.state.shifts = parsed.state.shifts.map((s: Shift) => ({
              ...s,
              StartTime: new Date(s.StartTime),
              EndTime: new Date(s.EndTime),
            }));
          }
          return parsed;
        },
        setItem: (name, value) => localStorage.setItem(name, JSON.stringify(value)),
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
);
