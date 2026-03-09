import { useRef } from 'react';
import {
  useShiftStore,
  useEmployeeStore,
  useRoleStore,
  useLocationStore,
  useSettingsStore,
  useBlockEventStore,
} from '../../store';
import {
  exportToJSON,
  importFromJSON,
  exportToCSV,
  exportToICS,
  downloadFile,
  readFileAsText,
} from '../../services/DataTransformer';
import {
  generateTestEmployees,
  generateTestRoles,
  generateTestLocations,
  generateTestShifts,
  generateTestBlockEvents,
} from '../../utils/testData';
import styles from './FileTab.module.css';

export function FileTab() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const shifts = useShiftStore((s) => s.shifts);
  const addShift = useShiftStore((s) => s.addShift);
  const employees = useEmployeeStore((s) => s.employees);
  const roles = useRoleStore((s) => s.roles);
  const locations = useLocationStore((s) => s.locations);
  const settings = useSettingsStore();

  const handleNew = () => {
    if (!confirm('Create a new schedule? This will clear all current data.')) return;
    useShiftStore.getState().shifts.forEach((s) => useShiftStore.getState().deleteShift(s.Id));
    useEmployeeStore.getState().employees.forEach((e) => useEmployeeStore.getState().deleteEmployee(e.id));
    useRoleStore.getState().roles.forEach((r) => useRoleStore.getState().deleteRole(r.id));
    useLocationStore.getState().locations.forEach((l) => useLocationStore.getState().deleteLocation(l.id));
    useBlockEventStore.getState().blockEvents.forEach((b) => useBlockEventStore.getState().deleteBlockEvent(b.id));
    useSettingsStore.getState().resetSettings();
  };

  const handleSaveJSON = () => {
    const json = exportToJSON(shifts, employees, roles, locations, {
      scheduleName: settings.scheduleName,
      timeFormat: settings.timeFormat,
      weekStartDay: settings.weekStartDay,
      defaultView: settings.defaultView,
      workingHoursStart: settings.workingHoursStart,
      workingHoursEnd: settings.workingHoursEnd,
      timeScaleInterval: settings.timeScaleInterval,
      showWeekends: settings.showWeekends,
    });
    const name = settings.scheduleName.replace(/[^a-zA-Z0-9]/g, '-') || 'schedule';
    downloadFile(json, `${name}.json`, 'application/json');
  };

  const handleExportCSV = () => {
    const csv = exportToCSV(shifts, employees, roles, locations);
    const name = settings.scheduleName.replace(/[^a-zA-Z0-9]/g, '-') || 'schedule';
    downloadFile(csv, `${name}.csv`, 'text/csv');
  };

  const handleExportICS = () => {
    const ics = exportToICS(shifts, employees, roles);
    const name = settings.scheduleName.replace(/[^a-zA-Z0-9]/g, '-') || 'schedule';
    downloadFile(ics, `${name}.ics`, 'text/calendar');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await readFileAsText(file);
      const data = importFromJSON(text);

      if (!confirm(`Import ${data.shifts.length} shifts, ${data.employees.length} employees, ${data.roles.length} roles, and ${data.locations.length} locations? This will replace your current data.`)) {
        return;
      }

      // Clear existing data
      useShiftStore.getState().shifts.forEach((s) => useShiftStore.getState().deleteShift(s.Id));
      useEmployeeStore.getState().employees.forEach((e) => useEmployeeStore.getState().deleteEmployee(e.id));
      useRoleStore.getState().roles.forEach((r) => useRoleStore.getState().deleteRole(r.id));
      useLocationStore.getState().locations.forEach((l) => useLocationStore.getState().deleteLocation(l.id));

      // Import new data
      for (const emp of data.employees) {
        useEmployeeStore.getState().addEmployee(emp);
      }
      for (const role of data.roles) {
        useRoleStore.getState().addRole(role);
      }
      for (const loc of data.locations) {
        useLocationStore.getState().addLocation(loc);
      }
      for (const shift of data.shifts) {
        addShift(shift);
      }

      if (data.settings) {
        useSettingsStore.getState().updateSettings(data.settings);
      }

      alert('Schedule imported successfully!');
    } catch (err) {
      alert(`Import failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }

    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleLoadTestData = () => {
    if (shifts.length > 0 || employees.length > 0) {
      if (!confirm('Load test data? This will replace your current data.')) return;
      useShiftStore.getState().shifts.forEach((s) => useShiftStore.getState().deleteShift(s.Id));
      useEmployeeStore.getState().employees.forEach((e) => useEmployeeStore.getState().deleteEmployee(e.id));
      useRoleStore.getState().roles.forEach((r) => useRoleStore.getState().deleteRole(r.id));
      useLocationStore.getState().locations.forEach((l) => useLocationStore.getState().deleteLocation(l.id));
      useBlockEventStore.getState().blockEvents.forEach((b) => useBlockEventStore.getState().deleteBlockEvent(b.id));
    }

    const testEmployees = generateTestEmployees();
    const testRoles = generateTestRoles();
    const testLocations = generateTestLocations();
    const testShifts = generateTestShifts();
    const testBlockEvents = generateTestBlockEvents();

    for (const emp of testEmployees) {
      useEmployeeStore.getState().addEmployee(emp);
    }
    for (const role of testRoles) {
      useRoleStore.getState().addRole(role);
    }
    for (const loc of testLocations) {
      useLocationStore.getState().addLocation(loc);
    }
    for (const shift of testShifts) {
      addShift(shift);
    }
    for (const block of testBlockEvents) {
      useBlockEventStore.getState().addBlockEvent(block);
    }

    useSettingsStore.getState().updateSettings({ scheduleName: 'Demo Schedule' });
  };

  return (
    <div className={styles.fileTab}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        style={{ display: 'none' }}
        onChange={handleFileSelected}
      />

      <div className={styles.group}>
        <span className={styles.groupLabel}>Schedule</span>
        <div className={styles.groupButtons}>
          <button className={styles.btn} onClick={handleNew}>
            <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
            New
          </button>
          <button className={styles.btn} onClick={handleImport}>
            <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Open
          </button>
          <button className={styles.btn} onClick={handleSaveJSON}>
            <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            Save
          </button>
        </div>
      </div>

      <div className={styles.separator} />

      <div className={styles.group}>
        <span className={styles.groupLabel}>Export</span>
        <div className={styles.groupButtons}>
          <button className={styles.btn} onClick={handleSaveJSON}>
            <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            JSON
          </button>
          <button className={styles.btn} onClick={handleExportCSV}>
            <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <line x1="3" y1="9" x2="21" y2="9" />
              <line x1="3" y1="15" x2="21" y2="15" />
              <line x1="9" y1="3" x2="9" y2="21" />
            </svg>
            Excel/CSV
          </button>
          <button className={styles.btn} onClick={handleExportICS}>
            <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            ICS/iCal
          </button>
          <button className={styles.btn} onClick={handlePrint}>
            <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Print
          </button>
        </div>
      </div>

      <div className={styles.separator} />

      <div className={styles.group}>
        <span className={styles.groupLabel}>Demo</span>
        <div className={styles.groupButtons}>
          <button className={styles.btnAccent} onClick={handleLoadTestData}>
            <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            Load Test Data
          </button>
        </div>
      </div>
    </div>
  );
}
