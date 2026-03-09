import { useState, useEffect } from 'react';
import { googleCalendarService } from '../../services/GoogleCalendarService';
import { useSettingsStore } from '../../store';
import styles from './GoogleCalendar.module.css';

export function GoogleCalendarPanel() {
  const googleConnected = useSettingsStore((s) => s.googleConnected);
  const googleCalendarId = useSettingsStore((s) => s.googleCalendarId);
  const syncDirection = useSettingsStore((s) => s.syncDirection);
  const syncInterval = useSettingsStore((s) => s.syncIntervalMinutes);
  const updateSettings = useSettingsStore((s) => s.updateSettings);

  const [calendars, setCalendars] = useState<{ id: string; summary: string; primary?: boolean }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (googleConnected) {
      setLoading(true);
      googleCalendarService.listCalendars().then((cals) => {
        setCalendars(cals);
        if (!googleCalendarId && cals.length > 0) {
          const primary = cals.find((c) => c.primary) || cals[0];
          updateSettings({ googleCalendarId: primary.id });
        }
        setLoading(false);
      });
    }
  }, [googleConnected]);

  if (!googleConnected) return null;

  return (
    <div className={styles.panel}>
      <div className={styles.panelRow}>
        <label className={styles.label}>Calendar</label>
        {loading ? (
          <span className={styles.loadingText}>Loading calendars...</span>
        ) : (
          <select
            className={styles.select}
            value={googleCalendarId || ''}
            onChange={(e) => updateSettings({ googleCalendarId: e.target.value })}
          >
            {calendars.map((cal) => (
              <option key={cal.id} value={cal.id}>
                {cal.summary} {cal.primary ? '(Primary)' : ''}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className={styles.panelRow}>
        <label className={styles.label}>Sync Direction</label>
        <select
          className={styles.select}
          value={syncDirection}
          onChange={(e) => updateSettings({ syncDirection: e.target.value as 'import' | 'export' | 'both' })}
        >
          <option value="import">Import Only</option>
          <option value="export">Export Only</option>
          <option value="both">Two-Way</option>
        </select>
      </div>

      <div className={styles.panelRow}>
        <label className={styles.label}>Auto-Sync</label>
        <select
          className={styles.select}
          value={syncInterval}
          onChange={(e) => updateSettings({ syncIntervalMinutes: Number(e.target.value) })}
        >
          <option value={5}>Every 5 min</option>
          <option value={15}>Every 15 min</option>
          <option value={30}>Every 30 min</option>
          <option value={0}>Manual Only</option>
        </select>
      </div>
    </div>
  );
}
