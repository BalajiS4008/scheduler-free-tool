import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ShiftTemplate {
  id: string;
  name: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  breakMinutes: number;
  roleId?: string;
}

interface TemplateStore {
  templates: ShiftTemplate[];
  addTemplate: (template: Omit<ShiftTemplate, 'id'>) => void;
  updateTemplate: (id: string, updates: Partial<ShiftTemplate>) => void;
  deleteTemplate: (id: string) => void;
}

const DEFAULT_TEMPLATES: ShiftTemplate[] = [
  { id: 'tpl-1', name: 'Morning 7-3', startHour: 7, startMinute: 0, endHour: 15, endMinute: 0, breakMinutes: 30 },
  { id: 'tpl-2', name: 'Afternoon 11-7', startHour: 11, startMinute: 0, endHour: 19, endMinute: 0, breakMinutes: 30 },
  { id: 'tpl-3', name: 'Evening 4-11', startHour: 16, startMinute: 0, endHour: 23, endMinute: 0, breakMinutes: 15 },
  { id: 'tpl-4', name: 'Split AM 8-12', startHour: 8, startMinute: 0, endHour: 12, endMinute: 0, breakMinutes: 0 },
  { id: 'tpl-5', name: 'Split PM 5-9', startHour: 17, startMinute: 0, endHour: 21, endMinute: 0, breakMinutes: 0 },
];

export const useTemplateStore = create<TemplateStore>()(
  persist(
    (set) => ({
      templates: DEFAULT_TEMPLATES,
      addTemplate: (template) =>
        set((state) => ({
          templates: [...state.templates, { ...template, id: crypto.randomUUID() }],
        })),
      updateTemplate: (id, updates) =>
        set((state) => ({
          templates: state.templates.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
      deleteTemplate: (id) =>
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        })),
    }),
    { name: 'scheduler-templates' }
  )
);
