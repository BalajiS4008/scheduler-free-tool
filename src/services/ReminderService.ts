/**
 * Reminder Service
 * Scans upcoming shifts and triggers notifications when reminder time is reached.
 * Uses setInterval to poll shifts every 30 seconds.
 */

import { useShiftStore } from '../store/shiftStore';
import { useEmployeeStore } from '../store/employeeStore';
import { useNotificationStore } from '../store/notificationStore';
import { useSettingsStore } from '../store/settingsStore';

class ReminderService {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private notifiedShiftIds = new Set<string>();

  start() {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => this.checkReminders(), 30_000);
    this.checkReminders();
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private checkReminders() {
    const shifts = useShiftStore.getState().shifts;
    const employees = useEmployeeStore.getState().employees;
    const settings = useSettingsStore.getState();
    const addNotification = useNotificationStore.getState().addNotification;

    const now = Date.now();

    for (const shift of shifts) {
      if (shift.IsGoogleEvent || shift.IsReadonly) continue;

      const reminderMinutes = shift.ReminderMinutes ?? settings.defaultReminderMinutes;
      if (reminderMinutes == null || reminderMinutes <= 0) continue;

      const shiftStart = new Date(shift.StartTime).getTime();
      const reminderTime = shiftStart - reminderMinutes * 60_000;
      const key = `${shift.Id}-${reminderMinutes}`;

      if (now >= reminderTime && now < shiftStart && !this.notifiedShiftIds.has(key)) {
        this.notifiedShiftIds.add(key);

        const employee = employees.find((e) => e.id === shift.EmployeeId);
        const empName = employee?.name || 'Unknown';
        const startStr = new Date(shift.StartTime).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        });

        const message = `Upcoming shift: ${empName} at ${startStr} (in ${reminderMinutes} min)`;
        addNotification('reminder', message, shift.Id, shift.EmployeeId);

        this.sendBrowserNotification(message);

        if (settings.enableSoundAlerts) {
          this.playAlertSound();
        }
      }
    }

    // Check overtime warnings
    if (settings.showOvertimeWarnings) {
      this.checkOvertime(shifts, employees, addNotification);
    }

    // Check conflict warnings
    if (settings.showConflictWarnings) {
      this.checkConflicts(shifts, employees, addNotification);
    }

    // Clean up old notified IDs (shifts that have passed)
    for (const key of this.notifiedShiftIds) {
      const shiftId = key.split('-')[0];
      const shift = shifts.find((s) => s.Id === shiftId);
      if (!shift || new Date(shift.StartTime).getTime() < now - 3600_000) {
        this.notifiedShiftIds.delete(key);
      }
    }
  }

  private checkOvertime(
    shifts: typeof useShiftStore extends { getState: () => { shifts: infer T } } ? T : never,
    employees: typeof useEmployeeStore extends { getState: () => { employees: infer T } } ? T : never,
    addNotification: (type: 'overtime', message: string, shiftId?: string, employeeId?: string) => void
  ) {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    for (const emp of employees) {
      if (!emp.isActive) continue;
      const key = `overtime-${emp.id}-${weekStart.toISOString()}`;
      if (this.notifiedShiftIds.has(key)) continue;

      const weekShifts = shifts.filter(
        (s) =>
          s.EmployeeId === emp.id &&
          !s.IsGoogleEvent &&
          new Date(s.StartTime) >= weekStart &&
          new Date(s.StartTime) < weekEnd
      );

      const totalHours = weekShifts.reduce((sum, s) => {
        const hours = (new Date(s.EndTime).getTime() - new Date(s.StartTime).getTime()) / 3600_000;
        return sum + Math.max(0, hours - (s.BreakMinutes || 0) / 60);
      }, 0);

      if (totalHours > emp.maxHoursPerWeek) {
        this.notifiedShiftIds.add(key);
        addNotification(
          'overtime',
          `${emp.name} is over max hours: ${totalHours.toFixed(1)}h / ${emp.maxHoursPerWeek}h this week`,
          undefined,
          emp.id
        );
      }
    }
  }

  private checkConflicts(
    shifts: typeof useShiftStore extends { getState: () => { shifts: infer T } } ? T : never,
    employees: typeof useEmployeeStore extends { getState: () => { employees: infer T } } ? T : never,
    addNotification: (type: 'conflict', message: string, shiftId?: string, employeeId?: string) => void
  ) {
    const now = new Date();
    const futureShifts = shifts.filter(
      (s) => !s.IsGoogleEvent && new Date(s.EndTime) > now
    );

    for (let i = 0; i < futureShifts.length; i++) {
      for (let j = i + 1; j < futureShifts.length; j++) {
        const a = futureShifts[i];
        const b = futureShifts[j];

        if (a.EmployeeId !== b.EmployeeId) continue;

        const key = `conflict-${[a.Id, b.Id].sort().join('-')}`;
        if (this.notifiedShiftIds.has(key)) continue;

        const aStart = new Date(a.StartTime).getTime();
        const aEnd = new Date(a.EndTime).getTime();
        const bStart = new Date(b.StartTime).getTime();
        const bEnd = new Date(b.EndTime).getTime();

        if (aStart < bEnd && bStart < aEnd) {
          this.notifiedShiftIds.add(key);
          const emp = employees.find((e) => e.id === a.EmployeeId);
          addNotification(
            'conflict',
            `Overlapping shifts for ${emp?.name || 'employee'}: ${a.Subject} and ${b.Subject}`,
            a.Id,
            a.EmployeeId
          );
        }
      }
    }
  }

  private async sendBrowserNotification(message: string) {
    const settings = useSettingsStore.getState();
    if (!settings.enableBrowserNotifications) return;

    if (Notification.permission === 'default') {
      await Notification.requestPermission();
    }

    if (Notification.permission === 'granted') {
      new Notification('Shift Scheduler', {
        body: message,
        icon: '/vite.svg',
      });
    }
  }

  private playAlertSound() {
    try {
      const ctx = new AudioContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscillator.frequency.setValueAtTime(800, ctx.currentTime);
      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.3);
    } catch {
      // Audio not available
    }
  }
}

export const reminderService = new ReminderService();
