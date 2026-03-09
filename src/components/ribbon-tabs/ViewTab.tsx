import { useSettingsStore } from '../../store';
import type { AppSettings } from '../../models';
import styles from './ViewTab.module.css';

export function ViewTab() {
  const settings = useSettingsStore();
  const update = useSettingsStore((s) => s.updateSettings);

  return (
    <div className={styles.toolbar}>
      <div className={styles.group}>
        <span className={styles.label}>Time Scale</span>
        <div className={styles.segmentGroup}>
          {([15, 30, 60] as const).map((v) => (
            <button
              key={v}
              className={`${styles.segmentBtn} ${settings.timeScaleInterval === v ? styles.segmentBtnActive : ''}`}
              onClick={() => update({ timeScaleInterval: v })}
            >
              {v}min
            </button>
          ))}
        </div>
      </div>

      <div className={styles.divider} />

      <div className={styles.group}>
        <span className={styles.label}>Work Hours</span>
        <input
          type="time"
          className={styles.timeInput}
          value={settings.workingHoursStart}
          onChange={(e) => update({ workingHoursStart: e.target.value })}
        />
        <span style={{ color: '#999', fontSize: 12 }}>to</span>
        <input
          type="time"
          className={styles.timeInput}
          value={settings.workingHoursEnd}
          onChange={(e) => update({ workingHoursEnd: e.target.value })}
        />
      </div>

      <div className={styles.divider} />

      <label className={styles.toggle}>
        <input
          type="checkbox"
          className={styles.toggleCheckbox}
          checked={settings.showWeekends}
          onChange={(e) => update({ showWeekends: e.target.checked })}
        />
        Weekends
      </label>

      <div className={styles.divider} />

      <div className={styles.group}>
        <span className={styles.label}>Row Height</span>
        <div className={styles.segmentGroup}>
          {(['compact', 'comfortable'] as const).map((v) => (
            <button
              key={v}
              className={`${styles.segmentBtn} ${settings.rowHeight === v ? styles.segmentBtnActive : ''}`}
              onClick={() => update({ rowHeight: v })}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.divider} />

      <div className={styles.group}>
        <span className={styles.label}>Color By</span>
        <select
          className={styles.select}
          value={settings.colorScheme}
          onChange={(e) => update({ colorScheme: e.target.value as AppSettings['colorScheme'] })}
        >
          <option value="employee">Employee</option>
          <option value="role">Role</option>
          <option value="location">Location</option>
        </select>
      </div>
    </div>
  );
}
