import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface BlockEvent {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  isAllDay: boolean;
  employeeId?: string;
  reason: 'holiday' | 'maintenance' | 'unavailable' | 'other';
}

interface BlockEventStore {
  blockEvents: BlockEvent[];
  addBlockEvent: (event: Omit<BlockEvent, 'id'>) => void;
  updateBlockEvent: (id: string, updates: Partial<BlockEvent>) => void;
  deleteBlockEvent: (id: string) => void;
}

export const useBlockEventStore = create<BlockEventStore>()(
  persist(
    (set) => ({
      blockEvents: [],
      addBlockEvent: (event) =>
        set((state) => ({
          blockEvents: [...state.blockEvents, { ...event, id: crypto.randomUUID() }],
        })),
      updateBlockEvent: (id, updates) =>
        set((state) => ({
          blockEvents: state.blockEvents.map((e) => (e.id === id ? { ...e, ...updates } : e)),
        })),
      deleteBlockEvent: (id) =>
        set((state) => ({
          blockEvents: state.blockEvents.filter((e) => e.id !== id),
        })),
    }),
    {
      name: 'scheduler-block-events',
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name);
          if (!str) return null;
          const parsed = JSON.parse(str);
          if (parsed?.state?.blockEvents) {
            parsed.state.blockEvents = parsed.state.blockEvents.map((e: BlockEvent) => ({
              ...e,
              startTime: new Date(e.startTime),
              endTime: new Date(e.endTime),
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
