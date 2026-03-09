import { create } from 'zustand';

export type RibbonTab = 'file' | 'schedule' | 'employees' | 'roles' | 'locations' | 'view' | 'settings';

interface UiStore {
  activeTab: RibbonTab;
  setActiveTab: (tab: RibbonTab) => void;
  isRibbonCollapsed: boolean;
  toggleRibbon: () => void;
}

export const useUiStore = create<UiStore>()((set) => ({
  activeTab: 'schedule',
  setActiveTab: (tab) => set({ activeTab: tab }),
  isRibbonCollapsed: false,
  toggleRibbon: () => set((state) => ({ isRibbonCollapsed: !state.isRibbonCollapsed })),
}));
