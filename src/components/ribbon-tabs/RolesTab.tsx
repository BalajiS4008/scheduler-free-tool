import { useState } from 'react';
import { useRoleStore, useEmployeeStore } from '../../store';
import { ColorPalette, getRandomColor } from '../shared/ColorPalette';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import type { Role } from '../../models';
import styles from './RolesTab.module.css';

interface RoleFormData {
  name: string;
  defaultHourlyRate: number;
  color: string;
}

const EMPTY_FORM: RoleFormData = {
  name: '',
  defaultHourlyRate: 15,
  color: getRandomColor('role'),
};

export function RolesTab() {
  const roles = useRoleStore((s) => s.roles);
  const addRole = useRoleStore((s) => s.addRole);
  const updateRole = useRoleStore((s) => s.updateRole);
  const deleteRole = useRoleStore((s) => s.deleteRole);
  const employees = useEmployeeStore((s) => s.employees);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<RoleFormData>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);

  const handleAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, color: getRandomColor('role') });
    setShowForm(true);
  };

  const handleEdit = (role: Role) => {
    setEditingId(role.id);
    setForm({ name: role.name, defaultHourlyRate: role.defaultHourlyRate, color: role.color });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editingId) {
      updateRole(editingId, form);
    } else {
      addRole({ ...form, isActive: true });
    }
    setShowForm(false);
    setEditingId(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const getEmployeeCount = (roleId: string) =>
    employees.filter((e) => e.roleIds.includes(roleId)).length;

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <button className={styles.addBtn} onClick={handleAdd}>
          + Add Role
        </button>
        <span className={styles.count}>{roles.length} role{roles.length !== 1 ? 's' : ''}</span>
      </div>

      <div className={styles.panel}>
        {showForm && (
          <div className={styles.form}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Role Name *</label>
                <input
                  className={styles.input}
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Manager, Server, Chef"
                  autoFocus
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Default Hourly Rate ($)</label>
                <input
                  className={styles.inputSmall}
                  type="number"
                  min={0}
                  step={0.5}
                  value={form.defaultHourlyRate}
                  onChange={(e) => setForm((p) => ({ ...p, defaultHourlyRate: parseFloat(e.target.value) || 0 }))}
                />
              </div>
            </div>
            <div className={styles.formGroupColor} style={{ marginTop: 10 }}>
              <label className={styles.label}>Color</label>
              <ColorPalette value={form.color} onChange={(c) => setForm((p) => ({ ...p, color: c }))} variant="role" />
            </div>
            <div className={styles.formActions}>
              <button className={styles.saveBtn} onClick={handleSave} disabled={!form.name.trim()}>
                {editingId ? 'Update' : 'Save'}
              </button>
              <button className={styles.cancelBtn} onClick={handleCancel}>Cancel</button>
            </div>
          </div>
        )}

        {roles.map((role) => (
          <div key={role.id} className={styles.item}>
            <div className={styles.colorDot} style={{ background: role.color }} />
            <div className={styles.itemInfo}>
              <div className={styles.itemName}>{role.name}</div>
              <div className={styles.itemMeta}>
                ${role.defaultHourlyRate.toFixed(2)}/hr &middot; {getEmployeeCount(role.id)} employee{getEmployeeCount(role.id) !== 1 ? 's' : ''}
              </div>
            </div>
            <div className={styles.itemActions}>
              <button className={styles.iconBtn} onClick={() => handleEdit(role)} title="Edit">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
              <button className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => setDeleteTarget(role)} title="Delete">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
              </button>
            </div>
          </div>
        ))}

        {roles.length === 0 && !showForm && (
          <div style={{ padding: '24px', textAlign: 'center', color: '#999', fontSize: 14 }}>
            No roles yet. Click "+ Add Role" to get started.
          </div>
        )}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Role"
          message={`Are you sure you want to delete "${deleteTarget.name}"? Employees with this role won't be affected.`}
          onConfirm={() => { deleteRole(deleteTarget.id); setDeleteTarget(null); }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
