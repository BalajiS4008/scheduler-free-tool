import { useEmployeeStore, useRoleStore, useShiftStore } from '../../store';
import styles from './ResourceHeaderTemplate.module.css';

interface ResourceData {
  Id?: string;
  Text?: string;
  Color?: string;
  resourceData?: {
    Id?: string;
    Text?: string;
    Color?: string;
  };
}

export function ResourceHeaderTemplate(props: { data?: ResourceData }) {
  const data = props.data;
  const employees = useEmployeeStore((s) => s.employees);
  const roles = useRoleStore((s) => s.roles);
  const shifts = useShiftStore((s) => s.shifts);

  if (!data) return null;

  const empId = data.resourceData?.Id || data.Id || '';
  const emp = employees.find((e) => e.id === empId);
  if (!emp) {
    return <div className={styles.header}><span className={styles.name}>{data.resourceData?.Text || data.Text || 'Unknown'}</span></div>;
  }

  const empRoles = roles.filter((r) => emp.roleIds.includes(r.id));
  const primaryRole = empRoles[0];

  // Count shifts and hours for current week
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay() + 1);
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);

  const empShifts = shifts.filter(
    (s) => s.EmployeeId === emp.id && !s.IsGoogleEvent && new Date(s.StartTime) >= weekStart && new Date(s.StartTime) < weekEnd
  );
  const shiftCount = empShifts.length;
  const totalHours = empShifts.reduce((sum, s) => {
    const h = (new Date(s.EndTime).getTime() - new Date(s.StartTime).getTime()) / 3600000;
    return sum + Math.max(0, h - (s.BreakMinutes || 0) / 60);
  }, 0);

  const getInitials = (name: string) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className={styles.header}>
      <div className={styles.avatar} style={{ background: emp.imageUrl ? 'transparent' : (emp.color || '#999') }}>
        {emp.imageUrl ? (
          <img src={emp.imageUrl} alt={emp.name} className={styles.avatarImg} />
        ) : (
          <span className={styles.initials}>{getInitials(emp.name)}</span>
        )}
      </div>
      <div className={styles.info}>
        <div className={styles.name}>{emp.name}</div>
        {primaryRole && (
          <div className={styles.role} style={{ color: primaryRole.color }}>
            {primaryRole.name}
          </div>
        )}
        <div className={styles.stats}>
          {shiftCount} shift{shiftCount !== 1 ? 's' : ''} &middot; {totalHours.toFixed(1)}h
        </div>
      </div>
    </div>
  );
}
