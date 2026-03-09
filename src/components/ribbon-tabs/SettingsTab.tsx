import { useState } from 'react';
import { useSettingsStore, useTemplateStore } from '../../store';
import { useRoleStore } from '../../store';
import { GoogleConnectButton } from '../google-calendar/GoogleConnectButton';
import { GoogleCalendarPanel } from '../google-calendar/GoogleCalendarPanel';
import styles from './SettingsTab.module.css';

export function SettingsTab() {
  const settings = useSettingsStore();
  const update = useSettingsStore((s) => s.updateSettings);
  const templates = useTemplateStore((s) => s.templates);
  const addTemplate = useTemplateStore((s) => s.addTemplate);
  const updateTemplate = useTemplateStore((s) => s.updateTemplate);
  const deleteTemplate = useTemplateStore((s) => s.deleteTemplate);
  const roles = useRoleStore((s) => s.roles).filter((r) => r.isActive);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [tplForm, setTplForm] = useState({ name: '', startHour: 9, startMinute: 0, endHour: 17, endMinute: 0, breakMinutes: 30, roleId: '' });

  const handleSaveTemplate = () => {
    if (!tplForm.name.trim()) return;
    if (editingId) {
      updateTemplate(editingId, tplForm);
      setEditingId(null);
    } else {
      addTemplate(tplForm);
    }
    setTplForm({ name: '', startHour: 9, startMinute: 0, endHour: 17, endMinute: 0, breakMinutes: 30, roleId: '' });
    setShowAddForm(false);
  };

  const handleEditTemplate = (id: string) => {
    const t = templates.find((t) => t.id === id);
    if (!t) return;
    setTplForm({ name: t.name, startHour: t.startHour, startMinute: t.startMinute, endHour: t.endHour, endMinute: t.endMinute, breakMinutes: t.breakMinutes, roleId: t.roleId || '' });
    setEditingId(id);
    setShowAddForm(true);
  };

  return (
    <div className={styles.settingsTab}>
      <div className={styles.group}>
        <span className={styles.groupLabel}>General</span>
        <div className={styles.groupContent}>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Time Format</span>
            <select
              className={styles.select}
              value={settings.timeFormat}
              onChange={(e) => update({ timeFormat: e.target.value as '12h' | '24h' })}
            >
              <option value="12h">12 Hour</option>
              <option value="24h">24 Hour</option>
            </select>
          </label>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Week Starts</span>
            <select
              className={styles.select}
              value={settings.weekStartDay}
              onChange={(e) => update({ weekStartDay: Number(e.target.value) as 0 | 1 | 6 })}
            >
              <option value={0}>Sunday</option>
              <option value={1}>Monday</option>
              <option value={6}>Saturday</option>
            </select>
          </label>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Default View</span>
            <select
              className={styles.select}
              value={settings.defaultView}
              onChange={(e) => update({ defaultView: e.target.value as typeof settings.defaultView })}
            >
              <option value="TimelineDay">Day</option>
              <option value="TimelineWeek">Week</option>
              <option value="TimelineWorkWeek">Work Week</option>
              <option value="TimelineMonth">Month</option>
              <option value="Agenda">Agenda</option>
            </select>
          </label>
        </div>
      </div>

      <div className={styles.separator} />

      <div className={styles.group}>
        <span className={styles.groupLabel}>Notifications</span>
        <div className={styles.groupContent}>
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={settings.showConflictWarnings}
              onChange={(e) => update({ showConflictWarnings: e.target.checked })}
            />
            Conflict Warnings
          </label>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={settings.showOvertimeWarnings}
              onChange={(e) => update({ showOvertimeWarnings: e.target.checked })}
            />
            Overtime Warnings
          </label>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={settings.enableBrowserNotifications}
              onChange={(e) => {
                if (e.target.checked && Notification.permission === 'default') {
                  Notification.requestPermission();
                }
                update({ enableBrowserNotifications: e.target.checked });
              }}
            />
            Browser Notifications
          </label>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={settings.enableSoundAlerts}
              onChange={(e) => update({ enableSoundAlerts: e.target.checked })}
            />
            Sound Alerts
          </label>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Default Reminder</span>
            <select
              className={styles.select}
              value={settings.defaultReminderMinutes ?? ''}
              onChange={(e) => {
                const val = e.target.value;
                update({ defaultReminderMinutes: val ? Number(val) : null });
              }}
            >
              <option value="">None</option>
              <option value="5">5 minutes</option>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="1440">1 day</option>
            </select>
          </label>
        </div>
      </div>

      <div className={styles.separator} />

      <div className={styles.group}>
        <span className={styles.groupLabel}>Google Calendar</span>
        <div className={styles.groupContent}>
          <GoogleConnectButton />
          <GoogleCalendarPanel />
        </div>
      </div>

      <div className={styles.separator} />

      <div className={styles.group}>
        <span className={styles.groupLabel}>Shift Templates</span>
        <div className={styles.templateSection}>
          <div className={styles.templateList}>
            {templates.map((t) => (
              <div key={t.id} className={styles.templateChip}>
                <span className={styles.templateChipName}>{t.name}</span>
                <span className={styles.templateChipTime}>
                  {String(t.startHour).padStart(2, '0')}:{String(t.startMinute).padStart(2, '0')}-{String(t.endHour).padStart(2, '0')}:{String(t.endMinute).padStart(2, '0')}
                </span>
                <button className={styles.templateChipBtn} onClick={() => handleEditTemplate(t.id)} title="Edit">&#9998;</button>
                <button className={styles.templateChipBtn} onClick={() => { if (confirm(`Delete "${t.name}"?`)) deleteTemplate(t.id); }} title="Delete">&times;</button>
              </div>
            ))}
          </div>
          {showAddForm ? (
            <div className={styles.templateForm}>
              <input className={styles.tplInput} placeholder="Name" value={tplForm.name} onChange={(e) => setTplForm({ ...tplForm, name: e.target.value })} />
              <div className={styles.tplTimeRow}>
                <input className={styles.tplTimeInput} type="number" min={0} max={23} value={tplForm.startHour} onChange={(e) => setTplForm({ ...tplForm, startHour: +e.target.value })} />
                <span>:</span>
                <input className={styles.tplTimeInput} type="number" min={0} max={59} step={5} value={tplForm.startMinute} onChange={(e) => setTplForm({ ...tplForm, startMinute: +e.target.value })} />
                <span>-</span>
                <input className={styles.tplTimeInput} type="number" min={0} max={23} value={tplForm.endHour} onChange={(e) => setTplForm({ ...tplForm, endHour: +e.target.value })} />
                <span>:</span>
                <input className={styles.tplTimeInput} type="number" min={0} max={59} step={5} value={tplForm.endMinute} onChange={(e) => setTplForm({ ...tplForm, endMinute: +e.target.value })} />
              </div>
              <input className={styles.tplInput} type="number" min={0} max={120} step={5} placeholder="Break min" value={tplForm.breakMinutes} onChange={(e) => setTplForm({ ...tplForm, breakMinutes: +e.target.value })} />
              {roles.length > 0 && (
                <select className={styles.select} value={tplForm.roleId} onChange={(e) => setTplForm({ ...tplForm, roleId: e.target.value })}>
                  <option value="">No role</option>
                  {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              )}
              <div className={styles.tplFormActions}>
                <button className={styles.tplSaveBtn} onClick={handleSaveTemplate}>{editingId ? 'Update' : 'Add'}</button>
                <button className={styles.tplCancelBtn} onClick={() => { setShowAddForm(false); setEditingId(null); }}>Cancel</button>
              </div>
            </div>
          ) : (
            <button className={styles.tplAddBtn} onClick={() => { setShowAddForm(true); setEditingId(null); setTplForm({ name: '', startHour: 9, startMinute: 0, endHour: 17, endMinute: 0, breakMinutes: 30, roleId: '' }); }}>+ Add Template</button>
          )}
        </div>
      </div>
    </div>
  );
}
