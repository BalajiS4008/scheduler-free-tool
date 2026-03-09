import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Role } from '../models';

interface RoleStore {
  roles: Role[];
  addRole: (role: Omit<Role, 'id'>) => void;
  updateRole: (id: string, updates: Partial<Role>) => void;
  deleteRole: (id: string) => void;
  getActiveRoles: () => Role[];
}

export const useRoleStore = create<RoleStore>()(
  persist(
    (set, get) => ({
      roles: [],
      addRole: (role) =>
        set((state) => ({
          roles: [...state.roles, { ...role, id: crypto.randomUUID() }],
        })),
      updateRole: (id, updates) =>
        set((state) => ({
          roles: state.roles.map((r) => (r.id === id ? { ...r, ...updates } : r)),
        })),
      deleteRole: (id) =>
        set((state) => ({
          roles: state.roles.filter((r) => r.id !== id),
        })),
      getActiveRoles: () => get().roles.filter((r) => r.isActive),
    }),
    { name: 'scheduler-roles' }
  )
);
