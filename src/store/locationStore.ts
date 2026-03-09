import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Location } from '../models';

interface LocationStore {
  locations: Location[];
  addLocation: (loc: Omit<Location, 'id'>) => void;
  updateLocation: (id: string, updates: Partial<Location>) => void;
  deleteLocation: (id: string) => void;
  getActiveLocations: () => Location[];
}

export const useLocationStore = create<LocationStore>()(
  persist(
    (set, get) => ({
      locations: [],
      addLocation: (loc) =>
        set((state) => ({
          locations: [...state.locations, { ...loc, id: crypto.randomUUID() }],
        })),
      updateLocation: (id, updates) =>
        set((state) => ({
          locations: state.locations.map((l) => (l.id === id ? { ...l, ...updates } : l)),
        })),
      deleteLocation: (id) =>
        set((state) => ({
          locations: state.locations.filter((l) => l.id !== id),
        })),
      getActiveLocations: () => get().locations.filter((l) => l.isActive),
    }),
    { name: 'scheduler-locations' }
  )
);
