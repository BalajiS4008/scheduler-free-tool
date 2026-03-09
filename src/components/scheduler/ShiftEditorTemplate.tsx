import { useEffect, useRef } from 'react';
import { DateTimePickerComponent } from '@syncfusion/ej2-react-calendars';
import { DropDownListComponent } from '@syncfusion/ej2-react-dropdowns';
import { NumericTextBoxComponent } from '@syncfusion/ej2-react-inputs';
import { TextBoxComponent } from '@syncfusion/ej2-react-inputs';
import { useEmployeeStore, useRoleStore, useLocationStore } from '../../store';
import styles from './ShiftEditorTemplate.module.css';

interface EditorData {
  Id?: string;
  Subject?: string;
  StartTime?: Date;
  EndTime?: Date;
  IsAllDay?: boolean;
  EmployeeId?: string;
  RoleId?: string;
  LocationId?: string;
  BreakMinutes?: number;
  Notes?: string;
  ReminderMinutes?: number | null;
  RecurrenceRule?: string;
}

const REMINDER_OPTIONS = [
  { text: 'None', value: 0 },
  { text: '5 minutes before', value: 5 },
  { text: '15 minutes before', value: 15 },
  { text: '30 minutes before', value: 30 },
  { text: '1 hour before', value: 60 },
  { text: '2 hours before', value: 120 },
  { text: '1 day before', value: 1440 },
];

const QUICK_TIMES: { label: string; startH: number; startM: number; endH: number; endM: number }[] = [
  { label: 'Morning (7-3)', startH: 7, startM: 0, endH: 15, endM: 0 },
  { label: 'Afternoon (11-7)', startH: 11, startM: 0, endH: 19, endM: 0 },
  { label: 'Evening (4-11)', startH: 16, startM: 0, endH: 23, endM: 0 },
  { label: 'Night (11-7a)', startH: 23, startM: 0, endH: 7, endM: 0 },
];

export function ShiftEditorTemplate(props: { data?: EditorData }) {
  const data = props.data;
  const employees = useEmployeeStore((s) => s.employees).filter((e) => e.isActive);
  const roles = useRoleStore((s) => s.roles).filter((r) => r.isActive);
  const locations = useLocationStore((s) => s.locations).filter((l) => l.isActive);

  const startRef = useRef<DateTimePickerComponent>(null);
  const endRef = useRef<DateTimePickerComponent>(null);

  const employeeData = employees.map((e) => ({ text: e.name, value: e.id }));
  const roleData = roles.map((r) => ({ text: r.name, value: r.id }));
  const locationData = [{ text: '(No Location)', value: '' }, ...locations.map((l) => ({ text: l.name, value: l.id }))];

  // Auto-set Subject when employee or role changes
  const subjectRef = useRef<TextBoxComponent>(null);

  useEffect(() => {
    if (!data?.Id && subjectRef.current && !subjectRef.current.value) {
      const emp = employees.find((e) => e.id === data?.EmployeeId);
      if (emp) {
        subjectRef.current.value = `Shift - ${emp.name}`;
      }
    }
  }, []);

  if (!data) return null;

  const applyQuickTime = (qt: typeof QUICK_TIMES[number]) => {
    if (startRef.current && endRef.current && data.StartTime) {
      const base = new Date(data.StartTime);
      const start = new Date(base);
      start.setHours(qt.startH, qt.startM, 0, 0);
      const end = new Date(base);
      end.setHours(qt.endH, qt.endM, 0, 0);
      if (end <= start) end.setDate(end.getDate() + 1);
      startRef.current.value = start;
      endRef.current.value = end;
    }
  };

  return (
    <div className={styles.editor}>
      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label}>Shift Title</label>
          <TextBoxComponent
            ref={subjectRef}
            id="Subject"
            data-name="Subject"
            className="e-field"
            value={data.Subject || ''}
            placeholder="e.g. Morning Shift - John"
          />
        </div>
      </div>

      <div className={styles.row2col}>
        <div className={styles.field}>
          <label className={styles.label}>Employee</label>
          <DropDownListComponent
            id="EmployeeId"
            data-name="EmployeeId"
            className="e-field"
            dataSource={employeeData}
            fields={{ text: 'text', value: 'value' }}
            value={data.EmployeeId || employees[0]?.id || ''}
            placeholder="Select employee"
            popupHeight="200px"
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Role</label>
          <DropDownListComponent
            id="RoleId"
            data-name="RoleId"
            className="e-field"
            dataSource={roleData}
            fields={{ text: 'text', value: 'value' }}
            value={data.RoleId || ''}
            placeholder="Select role"
            allowFiltering={false}
            popupHeight="200px"
          />
        </div>
      </div>

      <div className={styles.quickTimeRow}>
        <span className={styles.quickLabel}>Quick:</span>
        {QUICK_TIMES.map((qt) => (
          <button
            key={qt.label}
            type="button"
            className={styles.quickBtn}
            onClick={() => applyQuickTime(qt)}
          >
            {qt.label}
          </button>
        ))}
      </div>

      <div className={styles.row2col}>
        <div className={styles.field}>
          <label className={styles.label}>Start Time</label>
          <DateTimePickerComponent
            ref={startRef}
            id="StartTime"
            data-name="StartTime"
            className="e-field"
            value={data.StartTime ? new Date(data.StartTime) : new Date()}
            format="MM/dd/yyyy hh:mm a"
            step={15}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>End Time</label>
          <DateTimePickerComponent
            ref={endRef}
            id="EndTime"
            data-name="EndTime"
            className="e-field"
            value={data.EndTime ? new Date(data.EndTime) : new Date()}
            format="MM/dd/yyyy hh:mm a"
            step={15}
          />
        </div>
      </div>

      <div className={styles.row3col}>
        <div className={styles.field}>
          <label className={styles.label}>Location</label>
          <DropDownListComponent
            id="LocationId"
            data-name="LocationId"
            className="e-field"
            dataSource={locationData}
            fields={{ text: 'text', value: 'value' }}
            value={data.LocationId || ''}
            placeholder="Select location"
            popupHeight="200px"
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Break (min)</label>
          <NumericTextBoxComponent
            id="BreakMinutes"
            data-name="BreakMinutes"
            className="e-field"
            value={data.BreakMinutes || 0}
            min={0}
            max={120}
            step={5}
            format="n0"
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Reminder</label>
          <DropDownListComponent
            id="ReminderMinutes"
            data-name="ReminderMinutes"
            className="e-field"
            dataSource={REMINDER_OPTIONS}
            fields={{ text: 'text', value: 'value' }}
            value={data.ReminderMinutes || 0}
            popupHeight="200px"
          />
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label}>Notes</label>
          <TextBoxComponent
            id="Notes"
            data-name="Notes"
            className="e-field"
            value={data.Notes || ''}
            placeholder="Optional notes..."
            multiline={true}
          />
        </div>
      </div>
    </div>
  );
}
