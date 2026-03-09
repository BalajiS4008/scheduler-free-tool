import { useState } from 'react';
import { useLocationStore } from '../../store';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import type { Location } from '../../models';
import styles from './LocationsTab.module.css';

interface LocationFormData {
  name: string;
  address: string;
  operatingHoursStart: string;
  operatingHoursEnd: string;
}

const EMPTY_FORM: LocationFormData = {
  name: '',
  address: '',
  operatingHoursStart: '08:00',
  operatingHoursEnd: '22:00',
};

export function LocationsTab() {
  const locations = useLocationStore((s) => s.locations);
  const addLocation = useLocationStore((s) => s.addLocation);
  const updateLocation = useLocationStore((s) => s.updateLocation);
  const deleteLocation = useLocationStore((s) => s.deleteLocation);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<LocationFormData>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Location | null>(null);

  const handleAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const handleEdit = (loc: Location) => {
    setEditingId(loc.id);
    setForm({
      name: loc.name,
      address: loc.address || '',
      operatingHoursStart: loc.operatingHours?.start || '08:00',
      operatingHoursEnd: loc.operatingHours?.end || '22:00',
    });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    const data = {
      name: form.name.trim(),
      address: form.address.trim() || undefined,
      operatingHours: form.operatingHoursStart && form.operatingHoursEnd
        ? { start: form.operatingHoursStart, end: form.operatingHoursEnd }
        : undefined,
      isActive: true,
    };
    if (editingId) {
      updateLocation(editingId, data);
    } else {
      addLocation(data);
    }
    setShowForm(false);
    setEditingId(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const formatHours = (loc: Location) => {
    if (!loc.operatingHours) return '';
    return `${loc.operatingHours.start} - ${loc.operatingHours.end}`;
  };

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <button className={styles.addBtn} onClick={handleAdd}>
          + Add Location
        </button>
        <span className={styles.count}>{locations.length} location{locations.length !== 1 ? 's' : ''}</span>
      </div>

      <div className={styles.panel}>
        {showForm && (
          <div className={styles.form}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Location Name *</label>
                <input
                  className={styles.input}
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Main Location, Downtown"
                  autoFocus
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Address</label>
                <input
                  className={styles.input}
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Optional"
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Open</label>
                <input
                  className={styles.inputSmall}
                  type="time"
                  value={form.operatingHoursStart}
                  onChange={(e) => setForm((p) => ({ ...p, operatingHoursStart: e.target.value }))}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Close</label>
                <input
                  className={styles.inputSmall}
                  type="time"
                  value={form.operatingHoursEnd}
                  onChange={(e) => setForm((p) => ({ ...p, operatingHoursEnd: e.target.value }))}
                />
              </div>
            </div>
            <div className={styles.formActions}>
              <button className={styles.saveBtn} onClick={handleSave} disabled={!form.name.trim()}>
                {editingId ? 'Update' : 'Save'}
              </button>
              <button className={styles.cancelBtn} onClick={handleCancel}>Cancel</button>
            </div>
          </div>
        )}

        {locations.map((loc) => (
          <div key={loc.id} className={styles.item}>
            <div className={styles.locationIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </div>
            <div className={styles.itemInfo}>
              <div className={styles.itemName}>{loc.name}</div>
              <div className={styles.itemMeta}>
                {[loc.address, formatHours(loc)].filter(Boolean).join(' \u00B7 ') || 'No details'}
              </div>
            </div>
            <div className={styles.itemActions}>
              <button className={styles.iconBtn} onClick={() => handleEdit(loc)} title="Edit">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
              <button className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => setDeleteTarget(loc)} title="Delete">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
              </button>
            </div>
          </div>
        ))}

        {locations.length === 0 && !showForm && (
          <div style={{ padding: '24px', textAlign: 'center', color: '#999', fontSize: 14 }}>
            No locations yet. Click "+ Add Location" to get started.
          </div>
        )}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Location"
          message={`Are you sure you want to delete "${deleteTarget.name}"?`}
          onConfirm={() => { deleteLocation(deleteTarget.id); setDeleteTarget(null); }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
