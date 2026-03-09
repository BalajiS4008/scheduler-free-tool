import { useState, useMemo } from 'react';
import { useEmployeeStore, useRoleStore, useShiftStore } from '../../store';
import { ColorPalette, getRandomColor } from '../shared/ColorPalette';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import type { Employee } from '../../models';
import styles from './EmployeesTab.module.css';

type SortKey = 'name' | 'hours' | 'role';
type FilterKey = 'all' | 'active' | 'inactive';

interface EmployeeFormData {
  name: string;
  color: string;
  roleIds: string[];
  hourlyWage: number;
  maxHoursPerWeek: number;
  minHoursBetweenShifts: number;
  imageUrl?: string;
  imageSize?: number;
}

const EMPTY_FORM: EmployeeFormData = {
  name: '',
  color: getRandomColor('employee'),
  roleIds: [],
  hourlyWage: 15,
  maxHoursPerWeek: 40,
  minHoursBetweenShifts: 8,
  imageUrl: undefined,
  imageSize: undefined,
};

const MAX_IMAGE_SIZE = 500 * 1024; // 500KB

function formatFileSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function EmployeesTab() {
  const employees = useEmployeeStore((s) => s.employees);
  const addEmployee = useEmployeeStore((s) => s.addEmployee);
  const updateEmployee = useEmployeeStore((s) => s.updateEmployee);
  const deleteEmployee = useEmployeeStore((s) => s.deleteEmployee);
  const roles = useRoleStore((s) => s.roles);
  const shifts = useShiftStore((s) => s.shifts);

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('name');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EmployeeFormData>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);

  const getEmployeeHours = (empId: string): number => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() + 1);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    return shifts
      .filter((s) => s.EmployeeId === empId && new Date(s.StartTime) >= weekStart && new Date(s.EndTime) <= weekEnd)
      .reduce((sum, s) => {
        const hours = (new Date(s.EndTime).getTime() - new Date(s.StartTime).getTime()) / 3600000;
        return sum + Math.max(0, hours - (s.BreakMinutes || 0) / 60);
      }, 0);
  };

  const getEmployeeShiftCount = (empId: string): number => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() + 1);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    return shifts.filter(
      (s) => s.EmployeeId === empId && new Date(s.StartTime) >= weekStart && new Date(s.EndTime) <= weekEnd
    ).length;
  };

  const filtered = useMemo(() => {
    let list = [...employees];

    if (search) {
      const q = search.toLowerCase();
      list = list.filter((e) => e.name.toLowerCase().includes(q));
    }

    if (filter === 'active') list = list.filter((e) => e.isActive);
    if (filter === 'inactive') list = list.filter((e) => !e.isActive);

    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'hours') list.sort((a, b) => getEmployeeHours(b.id) - getEmployeeHours(a.id));

    return list;
  }, [employees, search, sort, filter, shifts]);

  const handleAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, color: getRandomColor('employee') });
    setShowForm(true);
  };

  const handleEdit = (emp: Employee) => {
    setEditingId(emp.id);
    setForm({
      name: emp.name,
      color: emp.color,
      roleIds: emp.roleIds,
      hourlyWage: emp.hourlyWage,
      maxHoursPerWeek: emp.maxHoursPerWeek,
      minHoursBetweenShifts: emp.minHoursBetweenShifts,
      imageUrl: emp.imageUrl,
      imageSize: emp.imageSize,
    });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editingId) {
      updateEmployee(editingId, form);
    } else {
      addEmployee({ ...form, isActive: true });
    }
    setShowForm(false);
    setEditingId(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const toggleRole = (roleId: string) => {
    setForm((prev) => ({
      ...prev,
      roleIds: prev.roleIds.includes(roleId)
        ? prev.roleIds.filter((r) => r !== roleId)
        : [...prev.roleIds, roleId],
    }));
  };

  const getInitials = (name: string) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <button className={styles.addBtn} onClick={handleAdd}>
          + Add Employee
        </button>
        <div className={styles.divider} />
        <input
          className={styles.searchInput}
          placeholder="Search employees..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className={styles.sortSelect} value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
          <option value="name">Sort: Name A-Z</option>
          <option value="hours">Sort: Hours</option>
        </select>
        <select className={styles.filterSelect} value={filter} onChange={(e) => setFilter(e.target.value as FilterKey)}>
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <span className={styles.count}>{employees.length} employee{employees.length !== 1 ? 's' : ''}</span>
      </div>

      <div className={styles.panel}>
        {showForm && (
          <div className={styles.form}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Name *</label>
                <input
                  className={styles.input}
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Employee name"
                  autoFocus
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Hourly Wage ($)</label>
                <input
                  className={styles.input}
                  type="number"
                  min={0}
                  step={0.5}
                  value={form.hourlyWage}
                  onChange={(e) => setForm((p) => ({ ...p, hourlyWage: parseFloat(e.target.value) || 0 }))}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Max Hours/Week</label>
                <input
                  className={styles.input}
                  type="number"
                  min={0}
                  value={form.maxHoursPerWeek}
                  onChange={(e) => setForm((p) => ({ ...p, maxHoursPerWeek: parseInt(e.target.value) || 0 }))}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Min Hours Between Shifts</label>
                <input
                  className={styles.input}
                  type="number"
                  min={0}
                  value={form.minHoursBetweenShifts}
                  onChange={(e) => setForm((p) => ({ ...p, minHoursBetweenShifts: parseInt(e.target.value) || 0 }))}
                />
              </div>
              <div className={styles.formGroupFull}>
                <label className={styles.label}>Color</label>
                <ColorPalette value={form.color} onChange={(c) => setForm((p) => ({ ...p, color: c }))} />
              </div>
              <div className={styles.formGroupFull}>
                <label className={styles.label}>Photo (max 500KB, jpg/png)</label>
                <div className={styles.imageUploadRow}>
                  {form.imageUrl && (
                    <div className={styles.imagePreview}>
                      <img src={form.imageUrl} alt="Preview" className={styles.previewImg} />
                      <span className={styles.imageSize}>{formatFileSize(form.imageSize)}</span>
                      <button type="button" className={styles.removeImgBtn} onClick={() => setForm((p) => ({ ...p, imageUrl: undefined, imageSize: undefined }))}>
                        &times;
                      </button>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className={styles.fileInput}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > MAX_IMAGE_SIZE) {
                        alert(`Image too large (${formatFileSize(file.size)}). Max size is 500KB.`);
                        e.target.value = '';
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => {
                        setForm((p) => ({ ...p, imageUrl: reader.result as string, imageSize: file.size }));
                      };
                      reader.readAsDataURL(file);
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>
              {roles.length > 0 && (
                <div className={styles.formGroupFull}>
                  <label className={styles.label}>Assigned Roles</label>
                  <div className={styles.chipGroup}>
                    {roles.filter((r) => r.isActive).map((role) => (
                      <button
                        key={role.id}
                        type="button"
                        className={`${styles.chip} ${form.roleIds.includes(role.id) ? styles.chipSelected : ''}`}
                        style={form.roleIds.includes(role.id) ? { background: role.color, borderColor: role.color } : {}}
                        onClick={() => toggleRole(role.id)}
                      >
                        {role.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className={styles.formActions}>
              <button className={styles.saveBtn} onClick={handleSave} disabled={!form.name.trim()}>
                {editingId ? 'Update' : 'Save'}
              </button>
              <button className={styles.cancelBtn} onClick={handleCancel}>Cancel</button>
            </div>
          </div>
        )}

        {filtered.map((emp) => {
          const empRoles = roles.filter((r) => emp.roleIds.includes(r.id));
          const shiftCount = getEmployeeShiftCount(emp.id);
          const hours = getEmployeeHours(emp.id);

          return (
            <div
              key={emp.id}
              className={styles.card}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', JSON.stringify({
                  Id: emp.id,
                  Name: emp.name,
                  Color: emp.color,
                }));
                e.dataTransfer.effectAllowed = 'copy';
              }}
              title="Drag to calendar to create shift"
            >
              <div className={styles.avatar} style={{ background: emp.imageUrl ? 'transparent' : emp.color }}>
                {emp.imageUrl ? (
                  <img src={emp.imageUrl} alt={emp.name} className={styles.avatarImg} />
                ) : (
                  getInitials(emp.name)
                )}
              </div>
              <div className={styles.cardInfo}>
                <div className={styles.cardName}>{emp.name}</div>
                <div className={styles.cardMeta}>
                  {empRoles.map((r) => (
                    <span key={r.id} className={styles.roleBadge} style={{ background: r.color }}>
                      {r.name}
                    </span>
                  ))}
                  <span className={styles.cardStats}>
                    {shiftCount}s &middot; {hours.toFixed(1)}h this week
                  </span>
                </div>
              </div>
              <div className={styles.cardActions}>
                <button className={styles.iconBtn} onClick={() => handleEdit(emp)} title="Edit">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
                <button className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => setDeleteTarget(emp)} title="Delete">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && !showForm && (
          <div style={{ padding: '24px', textAlign: 'center', color: '#999', fontSize: 14 }}>
            {employees.length === 0
              ? 'No employees yet. Click "+ Add Employee" to get started.'
              : 'No employees match your search.'}
          </div>
        )}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Employee"
          message={`Are you sure you want to delete "${deleteTarget.name}"? This cannot be undone.`}
          onConfirm={() => { deleteEmployee(deleteTarget.id); setDeleteTarget(null); }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
