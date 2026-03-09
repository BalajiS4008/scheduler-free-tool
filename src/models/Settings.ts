export interface AppSettings {
  timeFormat: '12h' | '24h';
  weekStartDay: 0 | 1 | 6;
  timezone: string;

  defaultView: 'TimelineDay' | 'TimelineWeek' | 'TimelineWorkWeek' | 'TimelineMonth' | 'Agenda';
  workingHoursStart: string;
  workingHoursEnd: string;
  workingDays: number[];
  timeScaleInterval: 15 | 30 | 60;
  showWeekends: boolean;
  rowHeight: 'compact' | 'comfortable';
  colorScheme: 'employee' | 'role' | 'location';

  showConflictWarnings: boolean;
  showOvertimeWarnings: boolean;
  showUnderstaffingAlerts: boolean;
  defaultReminderMinutes: number | null;
  enableBrowserNotifications: boolean;
  enableSoundAlerts: boolean;

  googleConnected: boolean;
  googleCalendarId?: string;
  syncDirection: 'import' | 'export' | 'both';
  syncIntervalMinutes: number;

  promoBannerDismissed: boolean;
  scheduleName: string;
}

export const defaultSettings: AppSettings = {
  timeFormat: '12h',
  weekStartDay: 1,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,

  defaultView: 'TimelineWeek',
  workingHoursStart: '08:00',
  workingHoursEnd: '18:00',
  workingDays: [1, 2, 3, 4, 5],
  timeScaleInterval: 30,
  showWeekends: true,
  rowHeight: 'comfortable',
  colorScheme: 'employee',

  showConflictWarnings: true,
  showOvertimeWarnings: true,
  showUnderstaffingAlerts: true,
  defaultReminderMinutes: null,
  enableBrowserNotifications: false,
  enableSoundAlerts: false,

  googleConnected: false,
  syncDirection: 'import',
  syncIntervalMinutes: 15,

  promoBannerDismissed: false,
  scheduleName: 'My Schedule',
};
