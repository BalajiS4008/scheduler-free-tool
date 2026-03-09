import { useEmployeeStore, useRoleStore, useLocationStore } from '../../store';
import styles from './QuickInfoTemplate.module.css';

interface QuickInfoData {
  Id?: string;
  Subject?: string;
  StartTime?: Date;
  EndTime?: Date;
  EmployeeId?: string;
  RoleId?: string;
  LocationId?: string;
  BreakMinutes?: number;
  CostEstimate?: number;
  Notes?: string;
  elementType?: string;
}

interface QuickInfoTemplateProps {
  data: QuickInfoData;
  onEdit: () => void;
  onDelete: () => void;
}

const formatTime = (date?: Date) => {
  if (!date) return '';
  return new Date(date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

const formatDate = (date?: Date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const getInitials = (name: string) =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

export function QuickInfoHeaderTemplate({ data }: { data: QuickInfoData }) {
  const employees = useEmployeeStore((s) => s.employees);
  const employee = employees.find((e) => e.id === data.EmployeeId);

  if (!data.Id || data.elementType === 'cell') return null;

  const color = employee?.color || '#6b7280';

  return (
    <div className={styles.header} style={{ background: color }}>
      <div className={styles.avatar}>
        {employee ? getInitials(employee.name) : '?'}
      </div>
      <div className={styles.headerInfo}>
        <div className={styles.subject}>{data.Subject || 'Shift'}</div>
        <div className={styles.headerMeta}>
          {employee?.name && <span>{employee.name}</span>}
          <span>{formatDate(data.StartTime)}</span>
        </div>
      </div>
    </div>
  );
}

export function QuickInfoContentTemplate({ data }: { data: QuickInfoData }) {
  const roles = useRoleStore((s) => s.roles);
  const locations = useLocationStore((s) => s.locations);

  if (!data.Id || data.elementType === 'cell') return null;

  const role = roles.find((r) => r.id === data.RoleId);
  const location = locations.find((l) => l.id === data.LocationId);

  const startTime = data.StartTime ? new Date(data.StartTime) : null;
  const endTime = data.EndTime ? new Date(data.EndTime) : null;
  const durationHours = startTime && endTime
    ? (endTime.getTime() - startTime.getTime()) / 3600000
    : 0;
  const netHours = Math.max(0, durationHours - (data.BreakMinutes || 0) / 60);

  return (
    <div className={styles.body}>
      {/* Time block */}
      <div className={styles.timeBlock}>
        <svg className={styles.timeIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <div className={styles.timeDetails}>
          <span className={styles.timeRange}>{formatTime(data.StartTime)} – {formatTime(data.EndTime)}</span>
          <span className={styles.duration}>
            {netHours.toFixed(1)} hrs
            {data.BreakMinutes ? ` (${data.BreakMinutes}m break)` : ''}
          </span>
        </div>
      </div>

      {/* Detail chips row */}
      <div className={styles.chipRow}>
        {role && (
          <span className={styles.chip} style={{ background: `${role.color}18`, color: role.color, borderColor: `${role.color}40` }}>
            {role.name}
          </span>
        )}
        {location && (
          <span className={styles.chip} style={{ background: 'rgba(16, 185, 129, 0.08)', color: 'var(--status-success)', borderColor: 'rgba(16, 185, 129, 0.25)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {location.name}
          </span>
        )}
      </div>

      {/* Cost */}
      {data.CostEstimate != null && data.CostEstimate > 0 && (
        <div className={styles.costRow}>
          <span className={styles.costLabel}>Estimated Cost</span>
          <span className={styles.costValue}>${data.CostEstimate.toFixed(2)}</span>
        </div>
      )}

      {/* Notes */}
      {data.Notes && (
        <div className={styles.notesBlock}>
          <span className={styles.notesLabel}>Notes</span>
          <p className={styles.notesText}>{data.Notes}</p>
        </div>
      )}
    </div>
  );
}

export function QuickInfoFooterTemplate({ data, onEdit, onDelete }: QuickInfoTemplateProps) {
  if (!data.Id || data.elementType === 'cell') return null;

  return (
    <div className={styles.footer}>
      <button className={styles.deleteBtn} onClick={onDelete} title="Delete shift">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
        </svg>
        Delete
      </button>
      <button className={styles.editBtn} onClick={onEdit}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
        Edit Shift
      </button>
    </div>
  );
}
