import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Employee } from '../models';

interface EmployeeStore {
  employees: Employee[];
  addEmployee: (emp: Omit<Employee, 'id' | 'createdAt'>) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  getActiveEmployees: () => Employee[];
  getEmployeesByRole: (roleId: string) => Employee[];
}

export const useEmployeeStore = create<EmployeeStore>()(
  persist(
    (set, get) => ({
      employees: [],
      addEmployee: (emp) =>
        set((state) => ({
          employees: [
            ...state.employees,
            { ...emp, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
          ],
        })),
      updateEmployee: (id, updates) =>
        set((state) => ({
          employees: state.employees.map((e) => (e.id === id ? { ...e, ...updates } : e)),
        })),
      deleteEmployee: (id) =>
        set((state) => ({
          employees: state.employees.filter((e) => e.id !== id),
        })),
      getActiveEmployees: () => get().employees.filter((e) => e.isActive),
      getEmployeesByRole: (roleId) =>
        get().employees.filter((e) => e.roleIds.includes(roleId)),
    }),
    { name: 'scheduler-employees' }
  )
);
