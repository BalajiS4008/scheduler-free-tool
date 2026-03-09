/**
 * Data Transformer Service
 * Handles JSON, Excel (CSV), and ICS export/import operations.
 */

import type { Shift, Employee, Role, Location, AppSettings } from '../models';

interface ScheduleData {
  version: string;
  exportedAt: string;
  settings: Partial<AppSettings>;
  employees: Employee[];
  roles: Role[];
  locations: Location[];
  shifts: Shift[];
}

// ---- JSON Export/Import ----

export function exportToJSON(
  shifts: Shift[],
  employees: Employee[],
  roles: Role[],
  locations: Location[],
  settings: Partial<AppSettings>
): string {
  const data: ScheduleData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    settings,
    employees,
    roles,
    locations,
    shifts: shifts.filter((s) => !s.IsGoogleEvent),
  };
  return JSON.stringify(data, null, 2);
}

export function importFromJSON(json: string): ScheduleData {
  const data = JSON.parse(json) as ScheduleData;
  if (!data.version || !data.shifts) {
    throw new Error('Invalid schedule file format');
  }
  // Rehydrate dates
  data.shifts = data.shifts.map((s) => ({
    ...s,
    StartTime: new Date(s.StartTime),
    EndTime: new Date(s.EndTime),
  }));
  return data;
}

// ---- CSV/Excel Export ----

export function exportToCSV(
  shifts: Shift[],
  employees: Employee[],
  roles: Role[],
  locations: Location[]
): string {
  const headers = [
    'Employee',
    'Role',
    'Location',
    'Date',
    'Start Time',
    'End Time',
    'Hours',
    'Break (min)',
    'Cost',
    'Notes',
  ];

  const rows = shifts
    .filter((s) => !s.IsGoogleEvent)
    .map((s) => {
      const emp = employees.find((e) => e.id === s.EmployeeId);
      const role = roles.find((r) => r.id === s.RoleId);
      const loc = locations.find((l) => l.id === s.LocationId);
      const start = new Date(s.StartTime);
      const end = new Date(s.EndTime);
      const hours = (end.getTime() - start.getTime()) / 3600000;
      const netHours = Math.max(0, hours - (s.BreakMinutes || 0) / 60);

      return [
        emp?.name || '',
        role?.name || '',
        loc?.name || '',
        start.toLocaleDateString(),
        start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        netHours.toFixed(2),
        String(s.BreakMinutes || 0),
        s.CostEstimate?.toFixed(2) || '0.00',
        (s.Notes || '').replace(/"/g, '""'),
      ];
    });

  const csvContent = [
    headers.join(','),
    ...rows.map((r) => r.map((cell) => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
}

// ---- ICS/iCal Export ----

export function exportToICS(
  shifts: Shift[],
  employees: Employee[],
  roles: Role[]
): string {
  const formatICSDate = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  };

  const events = shifts
    .filter((s) => !s.IsGoogleEvent)
    .map((s) => {
      const emp = employees.find((e) => e.id === s.EmployeeId);
      const role = roles.find((r) => r.id === s.RoleId);
      const start = new Date(s.StartTime);
      const end = new Date(s.EndTime);
      const summary = s.Subject || `${role?.name || 'Shift'} - ${emp?.name || 'Unknown'}`;

      return [
        'BEGIN:VEVENT',
        `UID:${s.Id}@scheduler`,
        `DTSTART:${formatICSDate(start)}`,
        `DTEND:${formatICSDate(end)}`,
        `SUMMARY:${summary}`,
        s.Notes ? `DESCRIPTION:${s.Notes.replace(/\n/g, '\\n')}` : '',
        `CATEGORIES:${role?.name || 'Shift'}`,
        'END:VEVENT',
      ]
        .filter(Boolean)
        .join('\r\n');
    });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Scheduler Free Tool//EN',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

// ---- File Download Helper ----

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ---- File Upload Helper ----

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
