import { useRoleStore } from '../../store';
import styles from './EventTemplate.module.css';

interface EventTemplateData {
  Subject?: string;
  StartTime?: Date;
  EndTime?: Date;
  RoleId?: string;
}

export function EventTemplate(props: { data?: EventTemplateData }) {
  const { data } = props;
  const roles = useRoleStore((s) => s.roles);
  if (!data) return null;
  const role = roles.find((r) => r.id === data.RoleId);

  const formatTime = (date?: Date) => {
    if (!date) return '';
    return new Date(date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  return (
    <div className={styles.event}>
      <span className={styles.eventSubject}>{data.Subject || 'Shift'}</span>
      <span className={styles.eventTime}>
        {formatTime(data.StartTime)} - {formatTime(data.EndTime)}
      </span>
      {role && <span className={styles.eventRole}>{role.name}</span>}
    </div>
  );
}
