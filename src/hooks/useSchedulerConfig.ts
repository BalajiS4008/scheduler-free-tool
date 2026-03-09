import { useMemo } from 'react';
import { useSettingsStore } from '../store';

export function useSchedulerConfig() {
  const settings = useSettingsStore();

  return useMemo(() => ({
    firstDayOfWeek: settings.weekStartDay,
    workHours: {
      highlight: true,
      start: settings.workingHoursStart,
      end: settings.workingHoursEnd,
    },
    timeScale: {
      enable: true,
      interval: 60,
      slotCount: 60 / settings.timeScaleInterval,
    },
    showWeekend: settings.showWeekends,
    workDays: settings.workingDays,
    rowAutoHeight: settings.rowHeight === 'comfortable',
    timeFormat: settings.timeFormat,
    defaultView: settings.defaultView,
  }), [settings]);
}
