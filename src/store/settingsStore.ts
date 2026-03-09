import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppSettings } from '../models';
import { defaultSettings } from '../models';

interface SettingsStore extends AppSettings {
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,
      updateSettings: (updates) => set((state) => ({ ...state, ...updates })),
      resetSettings: () => set(defaultSettings),
    }),
    { name: 'scheduler-settings' }
  )
);
