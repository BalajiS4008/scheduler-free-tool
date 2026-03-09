import { useState } from 'react';
import type { View } from '@syncfusion/ej2-react-schedule';
import { useLocationStore, useShiftStore, useTemplateStore, useEmployeeStore } from '../../store';
import styles from './ScheduleTab.module.css';

const VIEWS: { id: View; label: string }[] = [
  { id: 'TimelineDay', label: 'Day' },
  { id: 'TimelineWeek', label: 'Week' },
  { id: 'TimelineWorkWeek', label: 'Work Week' },
  { id: 'TimelineMonth', label: 'Month' },
  { id: 'Agenda', label: 'Agenda' },
];

interface ScheduleTabProps {
  currentView: View;
  selectedDate: Date;
  onViewChange: (view: View) => void;
  onDateChange: (date: Date) => void;
  onNewShift: () => void;
  locationFilter: string;
  onLocationFilterChange: (locationId: string) => void;
}

export function ScheduleTab({
  currentView,
  selectedDate,
  onViewChange,
  onDateChange,
  onNewShift,
  locationFilter,
  onLocationFilterChange,
}: ScheduleTabProps) {
  const locations = useLocationStore((s) => s.locations);
  const shifts = useShiftStore((s) => s.shifts);
  const addShift = useShiftStore((s) => s.addShift);
  const templates = useTemplateStore((s) => s.templates);
  const activeEmployees = useEmployeeStore((s) => s.employees).filter((e) => e.isActive);
  const [copiedWeek, setCopiedWeek] = useState<typeof shifts | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);

  const applyTemplate = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (!template || activeEmployees.length === 0) return;

    const day = new Date(selectedDate);
    const startTime = new Date(day);
    startTime.setHours(template.startHour, template.startMinute, 0, 0);
    const endTime = new Date(day);
    endTime.setHours(template.endHour, template.endMinute, 0, 0);

    const emp = activeEmployees[0];
    const hours = (endTime.getTime() - startTime.getTime()) / 3600000;
    const netHours = Math.max(0, hours - template.breakMinutes / 60);

    addShift({
      Subject: `${template.name} - ${emp.name}`,
      StartTime: startTime,
      EndTime: endTime,
      IsAllDay: false,
      EmployeeId: emp.id,
      RoleId: template.roleId || emp.roleIds[0] || '',
      LocationId: '',
      BreakMinutes: template.breakMinutes,
      CostEstimate: netHours * emp.hourlyWage,
      IsGoogleEvent: false,
      IsReadonly: false,
    });

    setShowTemplates(false);
  };

  const getWeekStart = (date: Date) => {
    const d = new Date(date);
    d.setDate(d.getDate() - d.getDay() + 1);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const handleCopyWeek = () => {
    const weekStart = getWeekStart(selectedDate);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const weekShifts = shifts.filter((s) => {
      if (s.IsGoogleEvent) return false;
      const start = new Date(s.StartTime);
      return start >= weekStart && start < weekEnd;
    });

    setCopiedWeek(weekShifts);
  };

  const handlePasteWeek = () => {
    if (!copiedWeek || copiedWeek.length === 0) return;

    const sourceWeekStart = getWeekStart(new Date(copiedWeek[0].StartTime));
    const targetWeekStart = getWeekStart(selectedDate);
    const offsetMs = targetWeekStart.getTime() - sourceWeekStart.getTime();

    for (const shift of copiedWeek) {
      const newStart = new Date(new Date(shift.StartTime).getTime() + offsetMs);
      const newEnd = new Date(new Date(shift.EndTime).getTime() + offsetMs);
      addShift({
        ...shift,
        StartTime: newStart,
        EndTime: newEnd,
        IsGoogleEvent: false,
        IsReadonly: false,
      });
    }
  };

  const navigatePrev = () => {
    const d = new Date(selectedDate);
    if (currentView === 'TimelineDay') d.setDate(d.getDate() - 1);
    else if (currentView === 'TimelineMonth') d.setMonth(d.getMonth() - 1);
    else d.setDate(d.getDate() - 7);
    onDateChange(d);
  };

  const navigateNext = () => {
    const d = new Date(selectedDate);
    if (currentView === 'TimelineDay') d.setDate(d.getDate() + 1);
    else if (currentView === 'TimelineMonth') d.setMonth(d.getMonth() + 1);
    else d.setDate(d.getDate() + 7);
    onDateChange(d);
  };

  const formatDateRange = (): string => {
    const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
    if (currentView === 'TimelineDay' || currentView === 'Agenda') {
      return selectedDate.toLocaleDateString('en-US', opts);
    }
    if (currentView === 'TimelineMonth') {
      return selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }
    // Week views
    const start = new Date(selectedDate);
    start.setDate(start.getDate() - start.getDay() + 1);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const s = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const e = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${s} - ${e}`;
  };

  return (
    <div className={styles.toolbar}>
      <div className={styles.navGroup}>
        <button className={styles.navBtn} onClick={navigatePrev} title="Previous">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button className={styles.todayBtn} onClick={() => onDateChange(new Date())}>
          Today
        </button>
        <button className={styles.navBtn} onClick={navigateNext} title="Next">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      <span className={styles.dateDisplay}>{formatDateRange()}</span>

      <div className={styles.divider} />

      {locations.length > 0 && (
        <select
          className={styles.filterSelect}
          value={locationFilter}
          onChange={(e) => onLocationFilterChange(e.target.value)}
        >
          <option value="">All Locations</option>
          {locations.filter((l) => l.isActive).map((loc) => (
            <option key={loc.id} value={loc.id}>{loc.name}</option>
          ))}
        </select>
      )}

      <button className={styles.addShiftBtn} onClick={onNewShift}>
        + New Shift
      </button>

      {templates.length > 0 && (
        <div style={{ position: 'relative' }}>
          <button
            className={styles.todayBtn}
            onClick={() => setShowTemplates(!showTemplates)}
            title="Apply shift template"
          >
            Templates
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginLeft: 4 }}>
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          {showTemplates && (
            <div className={styles.templateDropdown}>
              {templates.map((t) => (
                <button
                  key={t.id}
                  className={styles.templateItem}
                  onClick={() => applyTemplate(t.id)}
                >
                  <span className={styles.templateName}>{t.name}</span>
                  <span className={styles.templateTime}>
                    {String(t.startHour).padStart(2, '0')}:{String(t.startMinute).padStart(2, '0')} - {String(t.endHour).padStart(2, '0')}:{String(t.endMinute).padStart(2, '0')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className={styles.divider} />

      <button className={styles.todayBtn} onClick={handleCopyWeek} title="Copy this week's shifts">
        Copy Week
      </button>
      <button
        className={styles.todayBtn}
        onClick={handlePasteWeek}
        disabled={!copiedWeek}
        title={copiedWeek ? `Paste ${copiedWeek.length} shifts to this week` : 'Copy a week first'}
        style={{ opacity: copiedWeek ? 1 : 0.5 }}
      >
        Paste Week{copiedWeek ? ` (${copiedWeek.length})` : ''}
      </button>

      <div className={styles.spacer} />

      <div className={styles.viewGroup}>
        {VIEWS.map((v) => (
          <button
            key={v.id}
            className={`${styles.viewBtn} ${currentView === v.id ? styles.viewBtnActive : ''}`}
            onClick={() => onViewChange(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>
    </div>
  );
}
